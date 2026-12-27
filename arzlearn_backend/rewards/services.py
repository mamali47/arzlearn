from django.contrib.auth import get_user_model
from django.db import transaction
from django.utils import timezone

from .models import RewardRule, XPEvent


def award(user, kind, ref):
    with transaction.atomic():
        # قفل روی کاربر تا درخواست‌های همزمان از سقف روزانه رد نشوند
        get_user_model().objects.select_for_update().get(pk=user.pk)
        rule = RewardRule.objects.filter(kind=kind).first()
        if not rule or not rule.xp:
            return
        today = timezone.localtime().replace(hour=0, minute=0, second=0, microsecond=0)
        events = XPEvent.objects.filter(user=user, kind=kind)
        if rule.daily_limit and events.filter(created_at__gte=today).count() >= rule.daily_limit:
            return
        XPEvent.objects.get_or_create(user=user, kind=kind, ref=str(ref), defaults={'amount': rule.xp})
