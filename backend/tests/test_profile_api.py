import pytest
from django.test import Client

from apps.profile.models import (
    Profile,
    ProfileHeadline,
    ProfileHeadlineTranslation,
    ProfileSpokenLanguage,
    ProfileTranslation,
    SpokenLanguage,
    SpokenLanguageTranslation,
)


@pytest.mark.django_db
def test_public_profile_returns_headlines_and_spoken_languages():
    profile = Profile.objects.create(is_active=True)
    ProfileTranslation.objects.create(
        profile=profile,
        language_code="en",
        display_name="Vincent Shen",
        summary="Profile summary",
    )

    mobile = ProfileHeadline.objects.create(profile=profile, key="mobile", order=1)
    ProfileHeadlineTranslation.objects.create(
        headline=mobile,
        language_code="en",
        label="Mobile Developer",
        short_label="Mobile",
        summary="Mobile summary",
    )

    english, _ = SpokenLanguage.objects.get_or_create(
        code="en",
        defaults={"canonical_name": "English", "is_default": True},
    )
    SpokenLanguageTranslation.objects.update_or_create(
        spoken_language=english,
        language_code="en",
        defaults={"label": "English"},
    )
    ProfileSpokenLanguage.objects.create(
        profile=profile,
        spoken_language=english,
        proficiency_level="business",
        order=1,
    )

    response = Client().get("/api/v1/profile/?lang=en")
    assert response.status_code == 200
    items = response.json()
    assert len(items) == 1
    body = items[0]
    assert body["display_name"] == "Vincent Shen"
    assert body["headline"] == "Mobile Developer"
    assert len(body["headlines"]) == 1
    assert body["headlines"][0]["label"] == "Mobile Developer"
    assert len(body["spoken_languages"]) == 1
    assert body["spoken_languages"][0]["proficiency_level"] == "business"