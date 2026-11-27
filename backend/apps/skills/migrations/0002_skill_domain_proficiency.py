# Generated manually for skill domain and proficiency

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("skills", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="skill",
            name="domain",
            field=models.CharField(
                choices=[
                    ("ios", "iOS"),
                    ("android", "Android"),
                    ("frontend", "Frontend"),
                    ("backend", "Backend"),
                    ("cross_platform", "Cross-platform"),
                ],
                default="frontend",
                max_length=20,
            ),
        ),
        migrations.AddField(
            model_name="skill",
            name="experience_source",
            field=models.CharField(
                choices=[
                    ("professional", "Professional"),
                    ("non_professional", "Non-professional"),
                ],
                default="professional",
                max_length=24,
            ),
        ),
        migrations.AddField(
            model_name="skill",
            name="proficiency_level",
            field=models.CharField(
                choices=[
                    ("beginner", "Beginner"),
                    ("intermediate", "Intermediate"),
                    ("expert", "Expert"),
                ],
                default="intermediate",
                max_length=20,
            ),
        ),
    ]