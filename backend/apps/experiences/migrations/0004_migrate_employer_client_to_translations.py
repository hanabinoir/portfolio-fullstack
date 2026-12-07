from django.db import migrations


def _org_display_name(OrganizationTranslation, organization, language_code):
    if organization is None:
        return None
    translation = OrganizationTranslation.objects.filter(
        organization_id=organization.id,
        language_code=language_code,
    ).first()
    if translation is None:
        translation = OrganizationTranslation.objects.filter(
            organization_id=organization.id,
            language_code="en",
        ).first()
    if translation is not None:
        return translation.display_name
    return organization.name


def migrate_employer_client_to_translations(apps, schema_editor):
    Experience = apps.get_model("experiences", "Experience")
    ExperienceTranslation = apps.get_model("experiences", "ExperienceTranslation")
    Employment = apps.get_model("experiences", "Employment")
    Organization = apps.get_model("organizations", "Organization")
    OrganizationTranslation = apps.get_model("organizations", "OrganizationTranslation")

    for experience in Experience.objects.iterator():
        employment = Employment.objects.get(pk=experience.employment_id)
        employer_org = Organization.objects.get(pk=employment.employer_id)
        client_org = (
            Organization.objects.get(pk=employment.client_id)
            if employment.client_id
            else None
        )

        for translation in ExperienceTranslation.objects.filter(experience_id=experience.id):
            lang = translation.language_code
            translation.employer = _org_display_name(
                OrganizationTranslation, employer_org, lang
            ) or ""
            if client_org is not None:
                translation.client = _org_display_name(
                    OrganizationTranslation, client_org, lang
                )
            else:
                translation.client = None
            translation.save(update_fields=["employer", "client"])


def noop_reverse(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ("experiences", "0003_experiencetranslation_employer_client"),
        ("organizations", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(migrate_employer_client_to_translations, noop_reverse),
    ]