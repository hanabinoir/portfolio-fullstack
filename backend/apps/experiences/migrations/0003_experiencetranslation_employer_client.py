from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("experiences", "0002_migrate_zh_hk_to_zh_tw"),
    ]

    operations = [
        migrations.AddField(
            model_name="experiencetranslation",
            name="employer",
            field=models.CharField(blank=True, default="", max_length=200),
        ),
        migrations.AddField(
            model_name="experiencetranslation",
            name="client",
            field=models.CharField(blank=True, max_length=200, null=True),
        ),
    ]