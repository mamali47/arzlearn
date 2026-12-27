from django.conf import settings
from django.db import models


class Price(models.Model):
    """آخرین قیمت هر رمزارز (دلاری)، به‌روزشده از CoinGecko."""

    coingecko_id = models.CharField('شناسه CoinGecko', max_length=100, unique=True)
    slug = models.SlugField('آدرس صفحه', max_length=100, unique=True)
    symbol = models.CharField('نماد', max_length=20)
    name_fa = models.CharField('نام نمایشی', max_length=100)
    description = models.TextField('توضیحات صفحه', blank=True)
    image_url = models.URLField('لوگو', max_length=500, blank=True)
    price_value = models.DecimalField('قیمت (دلار)', max_digits=30, decimal_places=10, default=0)
    change_percent = models.DecimalField('تغییر ۲۴ ساعته', max_digits=12, decimal_places=2, default=0)
    market_cap = models.DecimalField('ارزش بازار', max_digits=30, decimal_places=0, null=True, blank=True)
    volume_24h = models.DecimalField('حجم ۲۴ ساعته', max_digits=30, decimal_places=0, null=True, blank=True)
    rank = models.PositiveIntegerField('رتبه', null=True, blank=True)
    sparkline = models.JSONField('نمودار ۷ روزه', default=list, blank=True)
    is_active = models.BooleanField('نمایش در سایت', default=True)
    is_featured = models.BooleanField('نمایش در باکس صفحه اصلی', default=False)
    home_order = models.PositiveIntegerField('ترتیب در باکس', default=100)
    updated_at = models.DateTimeField('آخرین بروزرسانی', auto_now=True)

    class Meta:
        verbose_name = 'رمزارز'
        verbose_name_plural = 'رمزارزها'
        ordering = [models.F('rank').asc(nulls_last=True)]

    def __str__(self):
        return f'{self.name_fa} ({self.symbol})'

    @property
    def is_positive_change(self):
        return self.change_percent >= 0


class MarketSnapshot(models.Model):
    """آمار کلی بازار؛ فقط یک ردیف دارد."""

    stats = models.JSONField('آمار کلی', default=dict, blank=True)
    trending = models.JSONField('ترندها', default=list, blank=True)
    fear_greed = models.JSONField('ترس و طمع', default=dict, blank=True)
    show_fear_greed = models.BooleanField('نمایش ترس و طمع', default=True)
    show_trending = models.BooleanField('نمایش ترندها', default=True)
    updated_at = models.DateTimeField('آخرین بروزرسانی', null=True, blank=True)

    class Meta:
        verbose_name = verbose_name_plural = 'داشبورد بازار'


class WatchlistItem(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, verbose_name='کاربر')
    price = models.ForeignKey(Price, on_delete=models.CASCADE, verbose_name='ارز')

    class Meta:
        unique_together = ('user', 'price')
        verbose_name = 'واچ‌لیست'
        verbose_name_plural = 'واچ‌لیست‌ها'
