from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    dependencies = [('prices', '0004_coins'), migrations.swappable_dependency(settings.AUTH_USER_MODEL)]

    operations = [
        migrations.CreateModel('MarketSnapshot', [
            ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
            ('stats', models.JSONField('آمار کلی', default=dict, blank=True)),
            ('trending', models.JSONField('ترندها', default=list, blank=True)),
            ('fear_greed', models.JSONField('ترس و طمع', default=dict, blank=True)),
            ('show_fear_greed', models.BooleanField('نمایش ترس و طمع', default=True)),
            ('show_trending', models.BooleanField('نمایش ترندها', default=True)),
            ('updated_at', models.DateTimeField('آخرین بروزرسانی', null=True, blank=True)),
        ], options={'verbose_name': 'داشبورد بازار', 'verbose_name_plural': 'داشبورد بازار'}),
        migrations.CreateModel('WatchlistItem', [
            ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
            ('price', models.ForeignKey('prices.price', on_delete=django.db.models.deletion.CASCADE, verbose_name='ارز')),
            ('user', models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=django.db.models.deletion.CASCADE, verbose_name='کاربر')),
        ], options={'verbose_name': 'واچ‌لیست', 'verbose_name_plural': 'واچ‌لیست‌ها', 'unique_together': {('user', 'price')}}),
    ]
