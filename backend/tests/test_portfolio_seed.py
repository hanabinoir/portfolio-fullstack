import pytest
from django.core.management import call_command

from apps.experiences.models import Experience, ExperienceTranslation
from apps.private_data.models import PrivateProfile
from apps.profile.models import Profile, ProfileSpokenLanguage, SpokenLanguage, SpokenLanguageTranslation
from apps.skills.models import Skill, SkillSourceClaim


@pytest.mark.django_db
def test_seed_fixture_populates_portfolio_data():
    ProfileSpokenLanguage.objects.all().delete()
    SpokenLanguageTranslation.objects.all().delete()
    SpokenLanguage.objects.all().delete()

    call_command("loaddata", "portfolio_seed")

    assert Profile.objects.exists()
    assert PrivateProfile.objects.exists()
    assert Experience.objects.count() > 5
    assert ExperienceTranslation.objects.filter(employer__gt="").count() > 5
    assert Skill.objects.count() > 10
    assert SkillSourceClaim.objects.count() > 0