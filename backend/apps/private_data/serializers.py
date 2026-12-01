from rest_framework import serializers

from apps.experiences.models import Employment, Experience, ExperienceTranslation, ExperienceURL
from apps.organizations.models import Organization
from apps.private_data.models import PrivateProfile
from apps.profile.models import Profile, ProfileLink, ProfileTranslation
from apps.profile.serializers import ProfileSerializer
from apps.skills.models import Skill, SkillTranslation


class PrivateProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = PrivateProfile
        fields = [
            "id",
            "profile",
            "address",
            "phone_number",
            "citizenship",
            "visa_type",
            "visa_expiry_date",
        ]
        read_only_fields = ["id", "profile"]


class AdminExperienceSerializer(serializers.Serializer):
    slug = serializers.SlugField(required=False, allow_blank=False)
    role = serializers.CharField(required=False, allow_blank=False)
    title = serializers.CharField(required=False, allow_blank=False)
    overview = serializers.CharField(required=False, allow_blank=True)
    responsibilities = serializers.CharField(required=False, allow_blank=True)
    contributions = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    start_date = serializers.DateField(required=False)
    end_date = serializers.DateField(required=False, allow_null=True)
    employer = serializers.CharField(required=False, allow_blank=False)
    client = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    is_published = serializers.BooleanField(required=False, default=True)
    order = serializers.IntegerField(required=False, min_value=0)
    urls = serializers.ListField(required=False, child=serializers.DictField(), default=list)

    def _get_or_create_organization(self, name):
        if not name:
            return None
        return Organization.objects.get_or_create(
            name=name.strip(), defaults={"website_url": None}
        )[0]

    def _upsert_translation(self, experience, validated_data):
        ExperienceTranslation.objects.update_or_create(
            experience=experience,
            language_code="en",
            defaults={
                "title": validated_data.get("title") or experience.role,
                "overview": validated_data.get("overview") or "",
                "responsibilities": validated_data.get("responsibilities") or "",
                "contributions": validated_data.get("contributions"),
            },
        )

    def _sync_urls(self, experience, urls):
        if urls is None:
            return

        ExperienceURL.objects.filter(experience=experience).delete()
        for index, item in enumerate(urls):
            if not item.get("url"):
                continue
            ExperienceURL.objects.create(
                experience=experience,
                url_type=item.get("url_type", "other"),
                label=item.get("label") or "Link",
                url=item["url"],
                order=item.get("order", index),
            )

    def create(self, validated_data):
        employer_name = validated_data.get("employer") or "Portfolio"
        employer_org = self._get_or_create_organization(employer_name)
        client_name = validated_data.get("client")
        client_org = self._get_or_create_organization(client_name) if client_name else None

        employment = Employment.objects.create(
            employer=employer_org,
            client=client_org,
            start_date=validated_data.get("start_date")
            or validated_data.get("end_date")
            or "2024-01-01",
            end_date=validated_data.get("end_date"),
            employment_type="full_time",
            order=validated_data.get("order", 0),
        )

        experience = Experience.objects.create(
            employment=employment,
            slug=validated_data.get("slug")
            or (validated_data.get("role") or "experience").lower().replace(" ", "-"),
            role=validated_data.get("role") or "Portfolio experience",
            start_date=validated_data.get("start_date")
            or validated_data.get("end_date")
            or "2024-01-01",
            end_date=validated_data.get("end_date"),
            is_published=validated_data.get("is_published", True),
            order=validated_data.get("order", 0),
        )
        self._upsert_translation(experience, validated_data)
        self._sync_urls(experience, validated_data.get("urls", []))
        return experience

    def update(self, instance, validated_data):
        if (
            "employer" in validated_data
            or "client" in validated_data
            or "start_date" in validated_data
            or "end_date" in validated_data
        ):
            employment = instance.employment
            if "employer" in validated_data and validated_data.get("employer"):
                employment.employer = self._get_or_create_organization(validated_data["employer"])
            if "client" in validated_data and validated_data.get("client"):
                employment.client = self._get_or_create_organization(validated_data["client"])
            if "start_date" in validated_data:
                employment.start_date = validated_data["start_date"]
            if "end_date" in validated_data:
                employment.end_date = validated_data["end_date"]
            employment.save()

        instance.slug = validated_data.get("slug", instance.slug)
        instance.role = validated_data.get("role", instance.role)
        instance.start_date = validated_data.get("start_date", instance.start_date)
        instance.end_date = validated_data.get("end_date", instance.end_date)
        instance.is_published = validated_data.get("is_published", instance.is_published)
        instance.order = validated_data.get("order", instance.order)
        instance.save()

        if (
            "title" in validated_data
            or "overview" in validated_data
            or "responsibilities" in validated_data
            or "contributions" in validated_data
        ):
            self._upsert_translation(
                instance,
                {
                    **validated_data,
                    "title": validated_data.get("title", instance.role),
                    "overview": validated_data.get("overview", ""),
                    "responsibilities": validated_data.get("responsibilities", ""),
                },
            )

        if "urls" in validated_data:
            self._sync_urls(instance, validated_data["urls"])

        return instance


class AdminSkillSerializer(serializers.Serializer):
    name = serializers.CharField(required=False, allow_blank=False)
    slug = serializers.SlugField(required=False, allow_blank=False)
    category = serializers.ChoiceField(
        required=False, choices=[choice[0] for choice in Skill.CATEGORY_CHOICES]
    )
    domain = serializers.ChoiceField(
        required=False, choices=[choice[0] for choice in Skill.DOMAIN_CHOICES]
    )
    proficiency_level = serializers.ChoiceField(
        required=False, choices=[choice[0] for choice in Skill.PROFICIENCY_CHOICES]
    )
    experience_source = serializers.ChoiceField(
        required=False, choices=[choice[0] for choice in Skill.EXPERIENCE_SOURCE_CHOICES]
    )
    display_name = serializers.CharField(required=False, allow_blank=False)
    description = serializers.CharField(required=False, allow_blank=True)
    duration_months = serializers.IntegerField(required=False, allow_null=True, min_value=0)
    is_featured = serializers.BooleanField(required=False, default=False)
    order = serializers.IntegerField(required=False, min_value=0)

    def _upsert_translation(self, skill, validated_data):
        SkillTranslation.objects.update_or_create(
            skill=skill,
            language_code="en",
            defaults={
                "display_name": validated_data.get("display_name") or skill.name,
                "description": validated_data.get("description") or "",
            },
        )

    def create(self, validated_data):
        skill = Skill.objects.create(
            name=validated_data.get("name") or "New skill",
            slug=validated_data.get("slug")
            or (validated_data.get("name") or "new-skill").lower().replace(" ", "-"),
            category=validated_data.get("category", "other"),
            domain=validated_data.get("domain", "frontend"),
            proficiency_level=validated_data.get("proficiency_level", "intermediate"),
            experience_source=validated_data.get("experience_source", "professional"),
            duration_months=validated_data.get("duration_months"),
            is_featured=validated_data.get("is_featured", False),
            order=validated_data.get("order", 0),
        )
        self._upsert_translation(skill, validated_data)
        return skill

    def update(self, instance, validated_data):
        instance.name = validated_data.get("name", instance.name)
        instance.slug = validated_data.get("slug", instance.slug)
        instance.category = validated_data.get("category", instance.category)
        instance.domain = validated_data.get("domain", instance.domain)
        instance.proficiency_level = validated_data.get(
            "proficiency_level", instance.proficiency_level
        )
        instance.experience_source = validated_data.get(
            "experience_source", instance.experience_source
        )
        instance.duration_months = validated_data.get("duration_months", instance.duration_months)
        instance.is_featured = validated_data.get("is_featured", instance.is_featured)
        instance.order = validated_data.get("order", instance.order)
        instance.save()
        if "display_name" in validated_data or "description" in validated_data:
            self._upsert_translation(
                instance,
                {
                    **validated_data,
                    "display_name": validated_data.get("display_name", instance.name),
                    "description": validated_data.get("description", ""),
                },
            )
        return instance


class AdminProfileLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProfileLink
        fields = ["id", "link_type", "label", "url", "order"]
        read_only_fields = ["id"]


class AdminProfileSerializer(serializers.Serializer):
    profile_picture_url = serializers.URLField(required=False, allow_blank=True, allow_null=True)
    is_active = serializers.BooleanField(required=False)
    display_name = serializers.CharField(required=False, allow_blank=False)
    headline = serializers.CharField(required=False, allow_blank=True)
    summary = serializers.CharField(required=False, allow_blank=True)
    links = serializers.ListField(required=False, child=serializers.DictField())

    def _sync_links(self, profile, links):
        if links is None:
            return

        existing = {str(item.pk): item for item in ProfileLink.objects.filter(profile=profile)}
        retained_ids = set()

        for index, item in enumerate(links):
            url = (item.get("url") or "").strip()
            if not url:
                continue

            link_id = item.get("id")
            payload = {
                "link_type": item.get("link_type", "other"),
                "label": (item.get("label") or "Link").strip(),
                "url": url,
                "order": item.get("order", index),
            }

            if link_id and str(link_id) in existing:
                link = existing[str(link_id)]
                for field, value in payload.items():
                    setattr(link, field, value)
                link.save()
                retained_ids.add(str(link_id))
                continue

            created = ProfileLink.objects.create(profile=profile, **payload)
            retained_ids.add(str(created.pk))

        for link_id, link in existing.items():
            if link_id not in retained_ids:
                link.delete()

    def update(self, instance, validated_data):
        instance.profile_picture_url = validated_data.get(
            "profile_picture_url", instance.profile_picture_url
        )
        instance.is_active = validated_data.get("is_active", instance.is_active)
        instance.save()

        translation_updates = {}
        if "display_name" in validated_data:
            translation_updates["display_name"] = validated_data["display_name"]
        if "headline" in validated_data:
            translation_updates["headline"] = validated_data["headline"]
        if "summary" in validated_data:
            translation_updates["summary"] = validated_data["summary"]

        if translation_updates:
            ProfileTranslation.objects.update_or_create(
                profile=instance,
                language_code="en",
                defaults=translation_updates,
            )

        if "links" in validated_data:
            self._sync_links(instance, validated_data["links"])

        return instance

    def to_representation(self, instance):
        return ProfileSerializer(instance, context=self.context).data
