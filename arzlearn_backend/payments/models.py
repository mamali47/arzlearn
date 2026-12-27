from django.conf import settings
from django.db import models


class Payment(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, verbose_name='کاربر')
    kind = models.CharField('نوع', max_length=10,
                            choices=[('journal', 'اشتراک ژورنال'), ('retake', 'آزمون مجدد'), ('book', 'کتاب')])
    object_id = models.PositiveIntegerField(default=0)
    amount = models.PositiveIntegerField('مبلغ (تومان)')
    authority = models.CharField(max_length=64, unique=True)
    paid = models.BooleanField('پرداخت‌شده', default=False)
    ref_id = models.CharField('کد پیگیری', max_length=40, blank=True)
    created_at = models.DateTimeField('تاریخ', auto_now_add=True)

    class Meta:
        verbose_name = 'پرداخت'
        verbose_name_plural = 'پرداخت‌ها'
