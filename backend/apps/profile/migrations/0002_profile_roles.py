# Generated manually for profile roles

import uuid

import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("profile", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="ProfileRole",
            fields=[
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "id",
                    models.UUIDField(
                        default=uuid.uuid4,
                        editable=False,
                        primary_key=True,
                        serialize=False,
                    ),
                ),
                (
                    "key",
                    models.CharField(
                        choices=[("mobile", "Mobile"), ("web", "Web")],
                        max_length=32,
                    ),
                ),
                ("order", models.PositiveIntegerField(default=0)),
                (
                    "profile",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="roles",
                        to="profile.profile",
                    ),
                ),
            ],
            options={
                "ordering": ["order", "key"],
            },
        ),
        migrations.AddConstraint(
            model_name="profilerole",
            constraint=models.UniqueConstraint(
                fields=("profile", "key"), name="unique_profile_role_key"
            ),
        ),
        migrations.CreateModel(
            name="ProfileRoleTranslation",
            fields=[
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "id",
                    models.UUIDField(
                        default=uuid.uuid4,
                        editable=False,
                        primary_key=True,
                        serialize=False,
                    ),
                ),
                (
                    "language_code",
                    models.CharField(
                        choices=[
                            ("en", "English"),
                            ("ja", "Japanese"),
                            ("ko", "Korean"),
                            ("zh-hk", "Cantonese (Hong Kong)"),
                        ],
                        default="en",
                        max_length=10,
                    ),
                ),
                ("label", models.CharField(max_length=120)),
                ("short_label", models.CharField(blank=True, max_length=60)),
                (
                    "role",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="translations",
                        to="profile.profilerole",
                    ),
                ),
            ],
        ),
        migrations.AddConstraint(
            model_name="profileroletranslation",
            constraint=models.UniqueConstraint(
                fields=("role", "language_code"),
                name="unique_profile_role_language",
            ),
        ),
    ]