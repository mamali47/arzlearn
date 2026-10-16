import logging

from django.core.management import call_command
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from .models import Article
from .telegram import post_article_to_telegram

logger = logging.getLogger(__name__)


@receiver(post_save, sender=Article)
def send_new_article_to_telegram(sender, instance, created, **kwargs):
    """
    هر بار که یک مقاله ذخیره می‌شود (چه ساخت جدید، چه ویرایش)، اگر وضعیت آن
    «منتشر شده» باشد و قبلاً به تلگرام ارسال نشده باشد، فوراً پست می‌شود.
    از Article.objects.filter(...).update() به‌جای article.save() استفاده
    می‌کنیم تا سیگنال post_save دوباره اجرا نشود (از حلقه‌ی بی‌نهایت جلوگیری می‌شود).
    """
    if instance.status != 'published' or instance.is_posted_to_telegram:
        return

    success = post_article_to_telegram(instance)
    if success:
        Article.objects.filter(pk=instance.pk).update(is_posted_to_telegram=True)


@receiver(post_save, sender=Article)
def regenerate_static_page(sender, instance, **kwargs):
    """
    هر بار مقاله‌ای ذخیره می‌شود (ساخت یا ویرایش)، فایل HTML سئو-فرندلی
    مخصوص همان مقاله دوباره ساخته می‌شود تا همیشه با آخرین تغییرات
    (عنوان، خلاصه، متن، تصویر و ...) هماهنگ بماند.

    اگر مقاله دیگر «منتشر شده» نیست (مثلاً به پیش‌نویس برگردانده شده)، فایل
    ایستای آن همان لحظه حذف می‌شود تا آدرس قدیمی با کد 200 در دسترس نماند.

    خطاها فقط لاگ می‌شوند و باعث خطا در ذخیره‌ی مقاله در ادمین نمی‌شوند؛
    چون این کار جانبی (side effect) است، نباید ذخیره‌ی اصلی مقاله را خراب کند.
    """
    if instance.status != 'published':
        # مقاله‌ای که به پیش‌نویس برگشته نباید با کد 200 روی دیسک بماند؛
        # وگرنه گوگل همچنان آن را می‌بیند و ایندکس می‌کند.
        _run('generate_static_pages', cleanup=True)
        return

    _run('generate_static_pages', slug=instance.slug)

    # اگر اسلاگ عوض شده باشد، پوشه‌ی اسلاگ قبلی را هم باید حذف کرد؛ وگرنه
    # آدرس قدیمی با محتوای تکراری برای همیشه با کد 200 جواب می‌دهد.
    _run('generate_static_pages', cleanup=True)

    # صفحه‌ی اصلی و صفحات دسته‌بندی هم فهرست مقالات را در HTML خودشان دارند؛
    # اگر فقط صفحه‌ی خود مقاله ساخته شود، خزنده روی صفحه‌ی اصلی همچنان
    # فهرست قدیمی را می‌بیند و مقاله‌ی تازه دیرتر کشف می‌شود.
    # هر کدام یک صفحه است و رندرشان چند دهم ثانیه طول می‌کشد.
    _run('generate_static_pages', only='home')
    _run('generate_static_pages', only='categories')


def _run(command, **kwargs):
    """خطاها فقط لاگ می‌شوند تا ذخیره‌ی مقاله در ادمین خراب نشود."""
    try:
        call_command(command, **kwargs)
    except Exception:
        logger.exception('اجرای %s با آرگومان‌های %s با خطا مواجه شد.', command, kwargs)


@receiver(post_delete, sender=Article)
def remove_static_page(sender, instance, **kwargs):
    """مقاله‌ی حذف‌شده نباید فایل ایستای قدیمی‌اش با کد 200 روی دیسک بماند."""
    _run('generate_static_pages', cleanup=True)
