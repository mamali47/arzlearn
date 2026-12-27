"""دریافت قیمت‌ها از CoinGecko (فقط یک درخواست در هر بروزرسانی)."""

import logging
from decimal import ROUND_HALF_UP, Decimal, InvalidOperation

import requests
import os

logger = logging.getLogger(__name__)

HEADERS = {
    'User-Agent': (
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) '
        'AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36'
    )
}

# ترتیب باکس صفحه اصلی
FEATURED = ['bitcoin', 'solana', 'dogecoin', 'ethereum', 'binancecoin',
            'hyperliquid', 'tether-gold', 'ripple']
FA_NAMES = {
    'bitcoin': 'بیت کوین', 'solana': 'سولانا', 'dogecoin': 'دوج کوین', 'ethereum': 'اتریوم',
    'binancecoin': 'بایننس کوین', 'hyperliquid': 'هایپرلیکوئید',
    'tether-gold': 'تتر گلد', 'ripple': 'ریپل',
}
# آدرس‌های قبلی سایت برای سئو حفظ می‌شوند
SLUGS = {'binancecoin': 'bnb', 'hyperliquid': 'hype', 'tether-gold': 'xaut'}
MARKETS_URL = 'https://api.coingecko.com/api/v3/coins/markets'


def _dec(value):
    try:
        return None if value is None else Decimal(str(value))
    except InvalidOperation:
        return None


def broadcast_price_update():
    """پخش آخرین قیمت‌ها به کلاینت‌های WebSocket. اگر Redis نبود، فقط هشدار می‌دهد."""
    from channels.layers import get_channel_layer
    from asgiref.sync import async_to_sync

    from .models import Price
    from .serializers import PriceSerializer

    try:
        channel_layer = get_channel_layer()
        if channel_layer is None:
            return

        serialized_prices = PriceSerializer(Price.objects.filter(is_active=True), many=True).data
        async_to_sync(channel_layer.group_send)(
            'prices_updates',
            {'type': 'price.update', 'prices': serialized_prices},
        )
    except Exception as exc:  # noqa: BLE001
        logger.warning(
            'پخش WebSocket ناموفق بود (احتمالاً Redis در دسترس نیست)، '
            'اما قیمت‌ها در دیتابیس ذخیره شدند. جزئیات خطا: %s', exc,
        )


def update_all_prices():
    from .models import Price

    headers = dict(HEADERS)
    api_key = os.environ.get('COINGECKO_API_KEY', '')
    if api_key:
        headers['x-cg-demo-api-key'] = api_key
    params = {'vs_currency': 'usd', 'order': 'market_cap_desc', 'per_page': 250,
              'page': 1, 'sparkline': 'true'}
    try:
        response = requests.get(MARKETS_URL, params=params, headers=headers, timeout=(5, 30))
        response.raise_for_status()
        data = response.json()
    except (requests.RequestException, ValueError) as exc:
        logger.error('خطا در دریافت قیمت از CoinGecko: %s', exc)
        return False

    updated = False
    for index, item in enumerate(data):
        cid = item.get('id')
        price = _dec(item.get('current_price'))
        # ۱۰۰ ارز برتر + ارزهای باکس + ارزهایی که قبلاً ثبت شده‌اند
        if price is None or not (index < 100 or cid in FEATURED or Price.objects.filter(coingecko_id=cid).exists()):
            continue
        change = _dec(item.get('price_change_percentage_24h')) or Decimal('0')
        spark = (item.get('sparkline_in_7d') or {}).get('price') or []
        values = {
            'symbol': item.get('symbol', '').upper(),
            'image_url': item.get('image') or '',
            'price_value': price.quantize(Decimal('1e-10'), rounding=ROUND_HALF_UP),
            'change_percent': change.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP),
            'market_cap': _dec(item.get('market_cap')),
            'volume_24h': _dec(item.get('total_volume')),
            'rank': item.get('market_cap_rank'),
            'sparkline': spark[::4],
        }
        # نام، آدرس و تنظیمات نمایش فقط بار اول ست می‌شوند تا تغییرات ادمین بماند
        first = {
            'name_fa': FA_NAMES.get(cid, item.get('name', cid)),
            'slug': SLUGS.get(cid, cid),
            'is_featured': cid in FEATURED,
            'home_order': FEATURED.index(cid) if cid in FEATURED else 100,
        }
        obj, created = Price.objects.get_or_create(coingecko_id=cid, defaults={**first, **values})
        if not created:
            for key, value in values.items():
                setattr(obj, key, value)
            obj.save()
        updated = True

    if updated:
        broadcast_price_update()
    return updated
