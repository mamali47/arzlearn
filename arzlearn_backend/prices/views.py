from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .ohlc import INTERVALS, get_ohlc
from .models import MarketSnapshot, Price, WatchlistItem
from .serializers import PriceDetailSerializer, PriceSerializer


class PriceListAPIView(generics.ListAPIView):
    """
    GET /api/prices/
    قیمت لحظه‌ای بیت‌کوین، اتریوم، سولانا، تتر و طلای ۱۸ عیار.
    فرانت‌اند برای بروزرسانی هر ثانیه، این endpoint را poll می‌کند
    (یا در فاز ۴ از طریق WebSocket لحظه‌ای دریافت می‌کند).
    """

    queryset = Price.objects.filter(is_active=True)
    serializer_class = PriceSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None


class PriceDetailAPIView(generics.RetrieveAPIView):
    queryset = Price.objects.filter(is_active=True)
    serializer_class = PriceDetailSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'


class MarketAPIView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        snap = MarketSnapshot.objects.filter(pk=1).first() or MarketSnapshot()
        return Response({
            'stats': snap.stats,
            'fear_greed': snap.fear_greed if snap.show_fear_greed else {},
            'trending': snap.trending if snap.show_trending else [],
        })


class WatchlistAPIView(APIView):
    """GET لیست، POST افزودن، DELETE حذف. خروجی همیشه لیست slugهاست."""

    permission_classes = [permissions.IsAuthenticated]

    def _list(self, request):
        items = WatchlistItem.objects.filter(user=request.user, price__is_active=True)
        return Response(list(items.values_list('price__slug', flat=True)))

    def get(self, request):
        return self._list(request)

    def post(self, request):
        price = get_object_or_404(Price, slug=request.data.get('slug'), is_active=True)
        WatchlistItem.objects.get_or_create(user=request.user, price=price)
        return self._list(request)

    def delete(self, request):
        WatchlistItem.objects.filter(user=request.user, price__slug=request.query_params.get('slug')).delete()
        return self._list(request)


class OhlcAPIView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, slug):
        price = get_object_or_404(Price, slug=slug, is_active=True)
        interval = request.query_params.get('interval')
        data = get_ohlc(price.symbol, interval if interval in INTERVALS else '4h')
        if data is None:
            return Response({'detail': 'نمودار فعلاً در دسترس نیست.'}, status=503)
        return Response(data)
