import logging
import os
import time

import requests

logger = logging.getLogger(__name__)
_cache = {}  # (coin, days) -> (انقضا، داده)


def get_ohlc(coingecko_id, days):
    """کندل‌ها از CoinGecko، با کش تا سهمیه‌ی رایگان حفظ شود."""
    key = (coingecko_id, days)
    expires, data = _cache.get(key, (0, None))
    if time.time() < expires:
        return data
    headers = {}
    if os.environ.get('COINGECKO_API_KEY'):
        headers['x-cg-demo-api-key'] = os.environ['COINGECKO_API_KEY']
    try:
        response = requests.get(f'https://api.coingecko.com/api/v3/coins/{coingecko_id}/ohlc',
                                params={'vs_currency': 'usd', 'days': days}, headers=headers, timeout=(10, 20))
        response.raise_for_status()
        data = response.json()
        _cache[key] = (time.time() + 3600, data)
    except (requests.RequestException, ValueError) as exc:
        logger.error('خطا در دریافت کندل %s: %s', coingecko_id, exc)
        _cache[key] = (time.time() + 60, data)  # داده‌ی قبلی، تلاش مجدد بعد از یک دقیقه
    return data
