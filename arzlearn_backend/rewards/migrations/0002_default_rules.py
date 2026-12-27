from django.db import migrations


def seed(apps, schema_editor):
    Rule = apps.get_model('rewards', 'RewardRule')
    for kind, xp, limit in [('comment', 10, 5), ('time', 5, 3), ('quiz', 50, 0)]:
        Rule.objects.get_or_create(kind=kind, defaults={'xp': xp, 'daily_limit': limit})


class Migration(migrations.Migration):
    dependencies = [('rewards', '0001_initial')]
    operations = [migrations.RunPython(seed, migrations.RunPython.noop)]
