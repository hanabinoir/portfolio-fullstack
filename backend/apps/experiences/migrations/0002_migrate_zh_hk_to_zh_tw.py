from django.db import migrations


def migrate_zh_hk_to_zh_tw(apps, schema_editor):
    language_models = [
        ("experiences", "ExperienceTranslation"),
        ("organizations", "OrganizationTranslation"),
        ("skills", "SkillTranslation"),
        ("profile", "ProfileTranslation"),
        ("profile", "ProfileHeadlineTranslation"),
        ("profile", "SpokenLanguageTranslation"),
    ]

    for app_label, model_name in language_models:
        model = apps.get_model(app_label, model_name)
        model.objects.filter(language_code="zh-hk").update(language_code="zh-TW")


def migrate_zh_tw_to_zh_hk(apps, schema_editor):
    language_models = [
        ("experiences", "ExperienceTranslation"),
        ("organizations", "OrganizationTranslation"),
        ("skills", "SkillTranslation"),
        ("profile", "ProfileTranslation"),
        ("profile", "ProfileHeadlineTranslation"),
        ("profile", "SpokenLanguageTranslation"),
    ]

    for app_label, model_name in language_models:
        model = apps.get_model(app_label, model_name)
        model.objects.filter(language_code="zh-TW").update(language_code="zh-hk")


class Migration(migrations.Migration):
    dependencies = [
        ("experiences", "0001_initial"),
        ("organizations", "0001_initial"),
        ("skills", "0001_initial"),
        ("profile", "0006_seed_spoken_languages"),
    ]

    operations = [
        migrations.RunPython(migrate_zh_hk_to_zh_tw, migrate_zh_tw_to_zh_hk),
    ]