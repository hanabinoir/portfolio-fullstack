from django.db import migrations

LANGUAGE_SPECS = (
    (
        "zh",
        "Chinese Mandarin",
        {"en": "Chinese Mandarin", "ja": "中国語（普通話）"},
        "native",
        1,
    ),
    (
        "en",
        "English",
        {"en": "English", "ja": "英語"},
        "business",
        2,
    ),
    (
        "ja",
        "Japanese",
        {"en": "Japanese", "ja": "日本語"},
        "professional",
        3,
    ),
    (
        "yue",
        "Cantonese",
        {"en": "Cantonese", "ja": "広東語"},
        "conversational",
        4,
    ),
)


def seed_spoken_languages(apps, schema_editor):
    Profile = apps.get_model("profile", "Profile")
    SpokenLanguage = apps.get_model("profile", "SpokenLanguage")
    SpokenLanguageTranslation = apps.get_model("profile", "SpokenLanguageTranslation")
    ProfileSpokenLanguage = apps.get_model("profile", "ProfileSpokenLanguage")

    languages_by_code = {}
    for code, canonical, labels, proficiency, order in LANGUAGE_SPECS:
        spoken, created = SpokenLanguage.objects.get_or_create(
            code=code,
            defaults={
                "canonical_name": canonical,
                "is_default": code == "en",
            },
        )
        if not created and spoken.canonical_name != canonical:
            spoken.canonical_name = canonical
            spoken.save(update_fields=["canonical_name"])
        if created and code == "en":
            spoken.is_default = True
            spoken.save(update_fields=["is_default"])

        for language_code, label in labels.items():
            SpokenLanguageTranslation.objects.update_or_create(
                spoken_language=spoken,
                language_code=language_code,
                defaults={"label": label},
            )

        languages_by_code[code] = (spoken, proficiency, order)

    for profile in Profile.objects.filter(is_active=True):
        ProfileSpokenLanguage.objects.filter(profile=profile).delete()
        for code, (spoken, proficiency, order) in languages_by_code.items():
            ProfileSpokenLanguage.objects.create(
                profile=profile,
                spoken_language=spoken,
                proficiency_level=proficiency,
                order=order,
            )


class Migration(migrations.Migration):

    dependencies = [
        ("profile", "0005_rename_profile_role_to_headline"),
    ]

    operations = [
        migrations.RunPython(seed_spoken_languages, migrations.RunPython.noop),
    ]