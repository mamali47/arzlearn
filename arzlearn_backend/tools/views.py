import csv
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.db import transaction
from django.http import HttpResponse
from django.utils import timezone
from rest_framework import serializers, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from prices.models import Price

from .models import Holding, PriceAlert, Subscription, Trade, WeekUsage

WEEKLY_LIMIT = 30


def positive(value):
    if value is not None and value <= 0:
        raise serializers.ValidationError('عدد باید بزرگ‌تر از صفر باشد.')


def num(**kw):
    return serializers.DecimalField(max_digits=30, decimal_places=10, validators=[positive], **kw)


def is_premium(user):
    return Subscription.objects.filter(user=user, active_until__gte=timezone.localdate()).exists()


def week_start():
    today = timezone.localdate()
    return today - timedelta(days=(today.weekday() - 5) % 7)  # شنبه


class CoinMixin(serializers.ModelSerializer):
    coin = serializers.SlugRelatedField(source='price', slug_field='slug',
                                        queryset=Price.objects.filter(is_active=True))
    name = serializers.CharField(source='price.name_fa', read_only=True)


class HoldingSerializer(CoinMixin):
    amount = num()

    class Meta:
        model = Holding
        fields = ('id', 'coin', 'name', 'exchange', 'amount')


class AlertSerializer(CoinMixin):
    target = num()

    class Meta:
        model = PriceAlert
        fields = ('id', 'coin', 'name', 'direction', 'target', 'triggered_at')
        read_only_fields = ('triggered_at',)


class TradeSerializer(serializers.ModelSerializer):
    entry = num()
    quantity = num()
    exit = num(required=False, allow_null=True)
    pnl = serializers.SerializerMethodField()

    class Meta:
        model = Trade
        fields = ('id', 'symbol', 'side', 'entry', 'exit', 'quantity', 'date', 'note', 'pnl')

    def get_pnl(self, obj):
        # سود و زیان فقط در پلن پولی
        return float(obj.pnl) if self.context['premium'] and obj.pnl is not None else None


class Owned(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    pagination_class = None
    limit = 100

    def get_queryset(self):
        return self.queryset.filter(user=self.request.user)

    def perform_create(self, serializer):
        if self.get_queryset().count() >= self.limit:
            raise ValidationError({'detail': f'حداکثر {self.limit} مورد مجاز است.'})
        serializer.save(user=self.request.user)


class HoldingViewSet(Owned):
    queryset = Holding.objects.select_related('price')
    serializer_class = HoldingSerializer


class AlertViewSet(Owned):
    queryset = PriceAlert.objects.select_related('price')
    serializer_class = AlertSerializer
    limit = 20


class TradePages(PageNumberPagination):
    page_size = 50


class TradeViewSet(Owned):
    queryset = Trade.objects.all()
    serializer_class = TradeSerializer
    pagination_class = TradePages

    def get_serializer_context(self):
        return {**super().get_serializer_context(), 'premium': is_premium(self.request.user)}

    def perform_create(self, serializer):
        user = self.request.user
        with transaction.atomic():
            get_user_model().objects.select_for_update().get(pk=user.pk)
            usage, _ = WeekUsage.objects.get_or_create(user=user, week=week_start())
            if usage.count >= WEEKLY_LIMIT and not is_premium(user):
                raise ValidationError({'detail': 'سقف ۳۰ معامله‌ی رایگان این هفته پر شده است.'})
            serializer.save(user=user)
            usage.count += 1
            usage.save()

    @action(detail=False)
    def summary(self, request):
        used = WeekUsage.objects.filter(user=request.user, week=week_start()).values_list('count', flat=True).first()
        data = {'premium': is_premium(request.user), 'used': used or 0, 'limit': WEEKLY_LIMIT}
        if data['premium']:
            values = [t.pnl for t in self.get_queryset() if t.pnl is not None]
            wins = [v for v in values if v > 0]
            losses = [v for v in values if v < 0]
            data['stats'] = {
                'closed': len(values), 'wins': len(wins), 'losses': len(losses),
                'win_rate': round(len(wins) * 100 / len(values), 1) if values else 0,
                'avg_win': round(float(sum(wins) / len(wins)), 2) if wins else 0,
                'avg_loss': round(float(sum(losses) / len(losses)), 2) if losses else 0,
                'total': round(float(sum(values)), 2),
            }
        return Response(data)

    @action(detail=False)
    def export(self, request):
        response = HttpResponse(content_type='text/csv; charset=utf-8')
        response['Content-Disposition'] = 'attachment; filename="journal.csv"'
        response.write('\ufeff')  # تا اکسل فارسی را درست بخواند
        writer = csv.writer(response)
        writer.writerow(['date', 'symbol', 'side', 'entry', 'exit', 'quantity', 'note'])
        # جلوگیری از اجرای فرمول در اکسل
        safe = lambda s: "'" + s if s.startswith(('=', '+', '-', '@', '\t', '\r')) else s
        for t in self.get_queryset().iterator():
            writer.writerow([t.date, safe(t.symbol), t.side, t.entry, t.exit, t.quantity, safe(t.note)])
        return response
