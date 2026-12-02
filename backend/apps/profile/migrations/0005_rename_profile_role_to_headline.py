import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("profile", "0004_alter_profileroletranslation_options"),
    ]

    operations = [
        migrations.RenameModel(
            old_name="ProfileRole",
            new_name="ProfileHeadline",
        ),
        migrations.RenameModel(
            old_name="ProfileRoleTranslation",
            new_name="ProfileHeadlineTranslation",
        ),
        migrations.RemoveConstraint(
            model_name="profileheadline",
            name="unique_profile_role_key",
        ),
        migrations.RemoveConstraint(
            model_name="profileheadlinetranslation",
            name="unique_profile_role_language",
        ),
        migrations.RenameField(
            model_name="profileheadlinetranslation",
            old_name="role",
            new_name="headline",
        ),
        migrations.AddConstraint(
            model_name="profileheadline",
            constraint=models.UniqueConstraint(
                fields=("profile", "key"),
                name="unique_profile_headline_key",
            ),
        ),
        migrations.AddConstraint(
            model_name="profileheadlinetranslation",
            constraint=models.UniqueConstraint(
                fields=("headline", "language_code"),
                name="unique_profile_headline_language",
            ),
        ),
        migrations.AlterField(
            model_name="profileheadline",
            name="profile",
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                related_name="headlines",
                to="profile.profile",
            ),
        ),
        migrations.RemoveField(
            model_name="profiletranslation",
            name="headline",
        ),
    ]