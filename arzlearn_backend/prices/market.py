import logging
import os
from datetime import timedelta

import requests
from django.utils import timezone

from .models import MarketSnapshot

logger = logging.getLogger(__name__)
CG = 'https://api.coingecko.com/api/v3'


def _get(url):
    headers = {}
    key = os.environ.get('COINGECKO_API_KEY', '')
    if key and url.startswith(CG):
        headers['x-cg-demo-api-key'] = key
    response = requests.get(url, headers=headers, timeout=(10, 20))
    response.raise_for_status()
    return response.json()


def update_market():
    """هر ۲ ساعت، تا سهمیه‌ی رایگان تمام نشود. هر بخش جدا خطا می‌خورد."""
    snap, _ = MarketSnapshot.objects.get_or_create(pk=1)
    if snap.updated_at and timezone.now() - snap.updated_at < timedelta(hours=2):
        return
    ok = True
    try:
        d = _get(f'{CG}/global')['data']
        snap.stats = {
            'market_cap': d['total_market_cap']['usd'],
            'volume': d['total_volume']['usd'],
            'btc': d['market_cap_percentage']['btc'],
            'eth': d['market_cap_percentage']['eth'],
        }
        snap.trending = [
            {'name': c['item']['name'], 'symbol': c['item']['symbol'], 'id': c['item']['id']}
            for c in _get(f'{CG}/search/trending')['coins'][:7]
        ]
    except (requests.RequestException, ValueError, KeyError) as exc:
        ok = False
        logger.error('خطا در دریافت آمار بازار: %s', exc)
    try:
        d = _get('https://api.alternative.me/fng/')['data'][0]
        snap.fear_greed = {'value': int(d['value']), 'label': d['value_classification']}
    except (requests.RequestException, ValueError, KeyError, IndexError) as exc:
        ok = False
        logger.error('خطا در دریافت شاخص ترس و طمع: %s', exc)
    if ok:
        snap.updated_at = timezone.now()
    snap.save()
