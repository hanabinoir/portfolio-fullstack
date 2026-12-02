from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("profile", "0002_profile_roles"),
    ]

    operations = [
        migrations.AddField(
            model_name="profileroletranslation",
            name="summary",
            field=models.TextField(blank=True),
        ),
    ]