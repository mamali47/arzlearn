from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('exchanges', '0002_remove_exchange_fee_exchange_maker_fee_and_more')]

    operations = [
        migrations.AddField('exchange', 'has_futures', models.BooleanField('معاملات فیوچرز', default=False)),
        migrations.AddField('exchange', 'requires_kyc', models.BooleanField('احراز هویت اجباری', default=False)),
        migrations.AddField('exchange', 'max_leverage', models.CharField('حداکثر اهرم', max_length=20, blank=True)),
        migrations.AddField('exchange', 'coins_count', models.PositiveIntegerField('تعداد ارزها', null=True, blank=True)),
    ]
