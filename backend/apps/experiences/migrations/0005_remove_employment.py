from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ("experiences", "0004_migrate_employer_client_to_translations"),
    ]

    operations = [
        migrations.RemoveField(
            model_name="experience",
            name="employment",
        ),
        migrations.DeleteModel(
            name="Employment",
        ),
    ]