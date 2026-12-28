import logging
import time

import requests

logger = logging.getLogger(__name__)
_cache = {}  # (symbol, interval) -> (انقضا، داده)
# تایم‌فریم سایت -> (Binance, OKX)
INTERVALS = {'15m': ('15m', '15m'), '1h': ('1h', '1H'), '4h': ('4h', '4H'),
             '1d': ('1d', '1Dutc'), '1w': ('1w', '1Wutc')}


def _rows(data):
    return [[int(c[0]), *(float(v) for v in c[1:5])] for c in data]


def _binance(symbol, interval):
    response = requests.get('https://data-api.binance.vision/api/v3/klines', timeout=(10, 15),
                            params={'symbol': f'{symbol}USDT', 'interval': INTERVALS[interval][0], 'limit': 300})
    response.raise_for_status()
    return _rows(response.json())


def _okx(symbol, interval):
    """برای ارزهایی که در بایننس نیستند (مثل HYPE)."""
    response = requests.get('https://www.okx.com/api/v5/market/candles', timeout=(10, 15),
                            params={'instId': f'{symbol}-USDT', 'bar': INTERVALS[interval][1], 'limit': 300})
    response.raise_for_status()
    return _rows(reversed(response.json().get('data', [])))


def get_ohlc(symbol, interval):
    key = (symbol, interval)
    expires, data = _cache.get(key, (0, None))
    if time.time() < expires:
        return data
    for source in (_binance, _okx):
        try:
            rows = source(symbol, interval)
        except (requests.RequestException, ValueError, TypeError, IndexError) as exc:
            logger.warning('کندل %s از %s دریافت نشد: %s', symbol, source.__name__, exc)
            continue
        if rows:
            _cache[key] = (time.time() + 60, rows)
            return rows
    _cache[key] = (time.time() + 60, data)
    return data
