"""عکس‌هایی که در دیتابیس هستند ولی روی این کامپیوتر نیستند را از سایت اصلی می‌گیرد."""
import re
from urllib.parse import quote, unquote

import requests
from django.apps import apps
from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import models
from django.utils._os import safe_join


class Command(BaseCommand):
    help = 'دانلود فایل‌های media از سایت اصلی'

    def add_arguments(self, parser):
        parser.add_argument('--from', dest='base', default='https://arzlearn.ir')

    def handle(self, *args, base, **options):
        names = set()
        for model in apps.get_models():
            for field in model._meta.concrete_fields:
                if isinstance(field, models.FileField) and field.storage.__class__.__name__ == 'FileSystemStorage' \
                        and str(field.storage.location) == str(settings.MEDIA_ROOT):
                    names.update(v for v in model.objects.values_list(field.name, flat=True) if v)
                elif isinstance(field, models.TextField):  # عکس‌های داخل متن مقاله
                    for text in model.objects.values_list(field.name, flat=True):
                        names.update(unquote(m) for m in re.findall(r'/media/([^"\'\s)?#<>,]+)', str(text or '')))
        done = failed = 0
        for name in sorted(names):
            try:
                target = safe_join(settings.MEDIA_ROOT, name)
                from pathlib import Path
                path = Path(target)
                if path.exists():
                    continue
                response = requests.get(f"{base.rstrip('/')}/media/{quote(name)}", timeout=(10, 60))
                response.raise_for_status()
                if 'text/html' in response.headers.get('content-type', ''):
                    raise ValueError('به جای فایل، صفحه HTML برگشت')
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(response.content)
                done += 1
            except Exception as exc:  # noqa: BLE001 - یک فایل خراب بقیه را متوقف نکند
                failed += 1
                self.stderr.write(f'{name}: {exc}')
        self.stdout.write(f'{len(names)} فایل در دیتابیس، {done} دانلود شد، {failed} ناموفق.')
