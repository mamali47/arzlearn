from django.conf import settings
from django.db import models

USER = settings.AUTH_USER_MODEL


def money(label, **kw):
    return models.DecimalField(label, max_digits=30, decimal_places=10, **kw)


class Holding(models.Model):
    user = models.ForeignKey(USER, on_delete=models.CASCADE, verbose_name='کاربر')
    price = models.ForeignKey('prices.Price', on_delete=models.CASCADE, verbose_name='ارز')
    exchange = models.CharField('صرافی', max_length=50, blank=True)
    amount = money('مقدار')

    class Meta:
        verbose_name = 'دارایی'
        verbose_name_plural = 'دارایی‌های پورتفولیو'


class Trade(models.Model):
    user = models.ForeignKey(USER, on_delete=models.CASCADE, verbose_name='کاربر')
    symbol = models.CharField('نماد', max_length=20)
    side = models.CharField('جهت', max_length=5, choices=[('long', 'خرید'), ('short', 'فروش')])
    entry = money('ورود')
    exit = money('خروج', null=True, blank=True)
    quantity = money('حجم')
    date = models.DateField('تاریخ')
    note = models.CharField('یادداشت', max_length=500, blank=True)

    class Meta:
        verbose_name = 'معامله'
        verbose_name_plural = 'معاملات ژورنال'
        ordering = ['-date', '-pk']

    @property
    def pnl(self):
        if self.exit is None:
            return None
        return (self.exit - self.entry) * self.quantity * (1 if self.side == 'long' else -1)


class WeekUsage(models.Model):
    """شمارنده‌ی ثبت هفتگی؛ با حذف معامله کم نمی‌شود."""

    user = models.ForeignKey(USER, on_delete=models.CASCADE)
    week = models.DateField()
    count = models.PositiveIntegerField(default=0)

    class Meta:
        unique_together = ('user', 'week')


class Subscription(models.Model):
    """تا وقتی درگاه نیست، ادمین بعد از دریافت ۲۴۹ هزار تومان دستی ثبت می‌کند."""

    user = models.OneToOneField(USER, on_delete=models.CASCADE, verbose_name='کاربر')
    active_until = models.DateField('فعال تا')

    class Meta:
        verbose_name = 'اشتراک ژورنال'
        verbose_name_plural = 'اشتراک‌های ژورنال'


class PriceAlert(models.Model):
    user = models.ForeignKey(USER, on_delete=models.CASCADE, verbose_name='کاربر')
    price = models.ForeignKey('prices.Price', on_delete=models.CASCADE, verbose_name='ارز')
    direction = models.CharField('شرط', max_length=5, choices=[('above', 'بالاتر از'), ('below', 'پایین‌تر از')])
    target = money('قیمت هدف')
    triggered_at = models.DateTimeField('زمان ارسال', null=True, blank=True)

    class Meta:
        verbose_name = 'هشدار قیمت'
        verbose_name_plural = 'هشدارهای قیمت'
        ordering = ['-pk']
