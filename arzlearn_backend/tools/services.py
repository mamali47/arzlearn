import logging

from django.conf import settings
from django.core.mail import send_mail
from django.db.models import F, Q
from django.utils import timezone

from .models import PriceAlert

logger = logging.getLogger(__name__)


def check_alerts():
    due = PriceAlert.objects.filter(triggered_at__isnull=True, price__price_value__gt=0).filter(
        Q(direction='above', price__price_value__gte=F('target'))
        | Q(direction='below', price__price_value__lte=F('target'))
    ).select_related('user', 'price')
    for alert in due:
        try:
            send_mail(
                f'هشدار قیمت {alert.price.name_fa}',
                f'قیمت {alert.price.symbol} به {float(alert.price.price_value):,} دلار رسید.',
                settings.DEFAULT_FROM_EMAIL, [alert.user.email],
            )
        except Exception as exc:  # noqa: BLE001 - دور بعد دوباره تلاش می‌شود
            logger.error('ارسال ایمیل هشدار ناموفق: %s', exc)
            continue
        alert.triggered_at = timezone.now()
        alert.save(update_fields=['triggered_at'])
