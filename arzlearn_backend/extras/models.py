from django.conf import settings
from django.core.files.storage import FileSystemStorage
from django.db import models

# بیرون از media تا PDF بدون خرید قابل دانلود نباشد
private_storage = FileSystemStorage(location=settings.BASE_DIR / 'private_books', base_url='/private/')


class Wallet(models.Model):
    label = models.CharField('نام نمایشی', max_length=100)
    chain = models.CharField('شبکه', max_length=3, choices=[('eth', 'اتریوم'), ('btc', 'بیت‌کوین')])
    address = models.CharField('آدرس عمومی', max_length=100)
    is_active = models.BooleanField('فعال', default=True)

    class Meta:
        verbose_name = 'کیف پول نهنگ'
        verbose_name_plural = 'کیف پول‌های نهنگ'
        unique_together = ('chain', 'address')

    def __str__(self):
        return self.label


class WhaleTransfer(models.Model):
    wallet = models.ForeignKey(Wallet, on_delete=models.CASCADE, verbose_name='کیف پول')
    tx = models.CharField('تراکنش', max_length=100)
    asset = models.CharField('دارایی', max_length=10)
    incoming = models.BooleanField('ورودی')
    amount = models.DecimalField('مقدار', max_digits=30, decimal_places=8)
    usd = models.DecimalField('ارزش دلاری', max_digits=30, decimal_places=0)
    time = models.DateTimeField('زمان')

    class Meta:
        verbose_name = 'انتقال بزرگ'
        verbose_name_plural = 'انتقال‌های بزرگ'
        unique_together = ('wallet', 'tx', 'asset', 'incoming')
        ordering = ['-time']


class Book(models.Model):
    title = models.CharField('عنوان', max_length=150)
    description = models.TextField('توضیح', blank=True)
    cover = models.ImageField('جلد', upload_to='books/', blank=True)
    pdf = models.FileField('فایل PDF', storage=private_storage, upload_to='pdf/')
    price = models.PositiveIntegerField('قیمت (تومان، ۰ = رایگان)', default=0)
    is_active = models.BooleanField('نمایش در سایت', default=True)

    class Meta:
        verbose_name = 'کتاب'
        verbose_name_plural = 'کتاب‌ها'

    def __str__(self):
        return self.title


class BookAccess(models.Model):
    """تا وقتی درگاه نیست، ادمین بعد از دریافت پول دستی ثبت می‌کند."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, verbose_name='کاربر')
    book = models.ForeignKey(Book, on_delete=models.CASCADE, verbose_name='کتاب')

    class Meta:
        verbose_name = 'خرید کتاب'
        verbose_name_plural = 'خریدهای کتاب'
        unique_together = ('user', 'book')
