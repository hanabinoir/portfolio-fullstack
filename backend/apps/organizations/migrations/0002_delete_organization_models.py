from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ("organizations", "0001_initial"),
        ("experiences", "0005_remove_employment"),
    ]

    operations = [
        migrations.DeleteModel(
            name="OrganizationTranslation",
        ),
        migrations.DeleteModel(
            name="Organization",
        ),
    ]