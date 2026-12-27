from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True
    dependencies = []

    operations = [
        migrations.CreateModel('Term', [
            ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
            ('title', models.CharField('اصطلاح', max_length=100, unique=True)),
            ('english', models.CharField('معادل انگلیسی', max_length=100, blank=True)),
            ('definition', models.TextField('توضیح')),
            ('is_active', models.BooleanField('نمایش در سایت', default=True)),
        ], options={'verbose_name': 'اصطلاح', 'verbose_name_plural': 'اصطلاحات', 'ordering': ['title']}),
    ]
