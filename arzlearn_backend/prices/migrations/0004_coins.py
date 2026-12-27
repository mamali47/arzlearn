from django.db import migrations, models


def clear(apps, schema_editor):
    # جدول قیمت فقط کش است و دوباره پر می‌شود
    apps.get_model('prices', 'Price').objects.all().delete()


class Migration(migrations.Migration):
    atomic = False
    dependencies = [('prices', '0003_alter_price_symbol')]

    operations = [
        migrations.RunPython(clear, migrations.RunPython.noop),
        migrations.AlterModelOptions('price', {'ordering': [models.F('rank').asc(nulls_last=True)], 'verbose_name': 'رمزارز', 'verbose_name_plural': 'رمزارزها'}),
        migrations.RemoveField('price', 'currency'),
        migrations.AlterField('price', 'symbol', models.CharField('نماد', max_length=20)),
        migrations.AlterField('price', 'name_fa', models.CharField('نام نمایشی', max_length=100)),
        migrations.AlterField('price', 'price_value', models.DecimalField('قیمت (دلار)', max_digits=30, decimal_places=10, default=0)),
        migrations.AlterField('price', 'change_percent', models.DecimalField('تغییر ۲۴ ساعته', max_digits=12, decimal_places=2, default=0)),
        migrations.AlterField('price', 'updated_at', models.DateTimeField('آخرین بروزرسانی', auto_now=True)),
        migrations.AddField('price', 'coingecko_id', models.CharField('شناسه CoinGecko', max_length=100, unique=True, default=''), preserve_default=False),
        migrations.AddField('price', 'slug', models.SlugField('آدرس صفحه', max_length=100, unique=True, default=''), preserve_default=False),
        migrations.AddField('price', 'description', models.TextField('توضیحات صفحه', blank=True)),
        migrations.AddField('price', 'image_url', models.URLField('لوگو', max_length=500, blank=True)),
        migrations.AddField('price', 'market_cap', models.DecimalField('ارزش بازار', max_digits=30, decimal_places=0, null=True, blank=True)),
        migrations.AddField('price', 'volume_24h', models.DecimalField('حجم ۲۴ ساعته', max_digits=30, decimal_places=0, null=True, blank=True)),
        migrations.AddField('price', 'rank', models.PositiveIntegerField('رتبه', null=True, blank=True)),
        migrations.AddField('price', 'sparkline', models.JSONField('نمودار ۷ روزه', default=list, blank=True)),
        migrations.AddField('price', 'is_active', models.BooleanField('نمایش در سایت', default=True)),
        migrations.AddField('price', 'is_featured', models.BooleanField('نمایش در باکس صفحه اصلی', default=False)),
        migrations.AddField('price', 'home_order', models.PositiveIntegerField('ترتیب در باکس', default=100)),
    ]
