import logging
import os
from datetime import datetime, timedelta, timezone as tz
from decimal import Decimal

import requests
from django.utils import timezone

from prices.models import Price

from .models import Wallet, WhaleTransfer

logger = logging.getLogger(__name__)
MIN_USD = Decimal(os.environ.get('WHALE_MIN_USD', '1000000'))
# فقط توکن‌های شناخته‌شده؛ توکن‌های جعلی نادیده گرفته می‌شوند
TOKENS = {
    '0xdac17f958d2ee523a2206206994597c13d831ec7': 'USDT',
    '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48': 'USDC',
    '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599': 'WBTC',
}


def _json(url, params=None):
    response = requests.get(url, params=params, timeout=(10, 20))
    response.raise_for_status()
    return response.json()


def _price(slug):
    return Price.objects.filter(slug=slug).values_list('price_value', flat=True).first() or Decimal(0)


def _eth(wallet):
    """خروجی: (tx, دارایی، ورودی؟، مقدار، timestamp)"""
    key = os.environ.get('ETHERSCAN_API_KEY', '')
    if not key:
        return
    me = wallet.address.lower()
    for action in ('txlist', 'tokentx'):
        data = _json('https://api.etherscan.io/v2/api', {
            'chainid': 1, 'module': 'account', 'action': action, 'address': me,
            'page': 1, 'offset': 100, 'sort': 'desc', 'apikey': key})
        if not isinstance(data.get('result'), list):
            raise ValueError(data.get('result'))
        for t in data['result']:
            if t.get('isError') == '1':
                continue
            if action == 'txlist':
                asset, decimals = 'ETH', 18
            else:
                asset = TOKENS.get(t.get('contractAddress', '').lower())
                decimals = int(t.get('tokenDecimal') or 18)
            if asset:
                amount = Decimal(t['value']) / Decimal(10) ** decimals
                yield t['hash'], asset, t['to'].lower() == me, amount, int(t['timeStamp'])


def _btc(wallet):
    me = wallet.address
    for t in _json(f'https://mempool.space/api/address/{me}/txs'):
        if not t['status'].get('confirmed'):
            continue
        sent = sum((i.get('prevout') or {}).get('value', 0) for i in t['vin']
                   if (i.get('prevout') or {}).get('scriptpubkey_address') == me)
        got = sum(o['value'] for o in t['vout'] if o.get('scriptpubkey_address') == me)
        net = got - sent  # باقی‌مانده‌ی برگشتی حساب نمی‌شود
        yield t['txid'], 'BTC', net > 0, Decimal(abs(net)) / Decimal(10 ** 8), t['status']['block_time']


def update_whales():
    btc, eth = _price('bitcoin'), _price('ethereum')
    rates = {'BTC': btc, 'WBTC': btc, 'ETH': eth, 'USDT': Decimal(1), 'USDC': Decimal(1)}
    since = timezone.now() - timedelta(days=7)
    for wallet in Wallet.objects.filter(is_active=True):
        try:
            for tx, asset, incoming, amount, stamp in (_eth if wallet.chain == 'eth' else _btc)(wallet):
                when = datetime.fromtimestamp(stamp, tz.utc)
                usd = amount * rates[asset]
                if usd >= MIN_USD and when >= since:
                    WhaleTransfer.objects.get_or_create(
                        wallet=wallet, tx=tx, asset=asset, incoming=incoming,
                        defaults={'amount': round(amount, 8), 'usd': round(usd), 'time': when})
        except (requests.RequestException, ValueError, KeyError) as exc:
            logger.error('خطا در بررسی کیف پول %s: %s', wallet.label, exc)
