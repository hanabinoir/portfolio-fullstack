from rest_framework import serializers

from apps.common.translation import get_requested_language, get_translation_for
from apps.profile.models import (
    Profile,
    ProfileLink,
    ProfileRole,
    ProfileSpokenLanguage,
    ProfileTranslation,
)


class ProfileLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProfileLink
        fields = ["id", "link_type", "label", "url", "order"]
        read_only_fields = ["id"]


class ProfileRoleSerializer(serializers.ModelSerializer):
    label = serializers.SerializerMethodField()
    short_label = serializers.SerializerMethodField()
    summary = serializers.SerializerMethodField()

    class Meta:
        model = ProfileRole
        fields = ["key", "label", "short_label", "summary", "order"]

    def _lang(self):
        return get_requested_language(self.context.get("request"), self.context.get("lang"), "en")

    def _translation(self, obj):
        return get_translation_for(obj, self._lang())

    def get_label(self, obj) -> str:
        translation = self._translation(obj)
        return translation.label if translation else obj.key

    def get_short_label(self, obj) -> str:
        translation = self._translation(obj)
        return translation.short_label if translation else ""

    def get_summary(self, obj) -> str:
        translation = self._translation(obj)
        return translation.summary if translation else ""


class ProfileSpokenLanguageSerializer(serializers.ModelSerializer):
    language_name = serializers.SerializerMethodField()

    class Meta:
        model = ProfileSpokenLanguage
        fields = ["language_name", "proficiency_level", "order"]

    def get_language_name(self, obj) -> str:
        language = obj.spoken_language
        lang = self.context.get("lang", "en")
        translation = (
            language.translations.filter(language_code=lang).first()
            or language.translations.filter(language_code="en").first()
        )
        return translation.label if translation else language.canonical_name


class ProfileSerializer(serializers.ModelSerializer):
    display_name = serializers.SerializerMethodField()
    headline = serializers.SerializerMethodField()
    summary = serializers.SerializerMethodField()
    links = ProfileLinkSerializer(many=True, read_only=True)
    roles = ProfileRoleSerializer(many=True, read_only=True)
    spoken_languages = ProfileSpokenLanguageSerializer(many=True, read_only=True)
    content_language = serializers.SerializerMethodField()

    class Meta:
        model = Profile
        fields = [
            "id",
            "profile_picture_url",
            "is_active",
            "display_name",
            "headline",
            "summary",
            "roles",
            "links",
            "spoken_languages",
            "content_language",
        ]

    def _lang(self):
        return get_requested_language(self.context.get("request"), self.context.get("lang"), "en")

    def _translation(self, obj):
        return get_translation_for(obj, self._lang())

    def get_display_name(self, obj) -> str | None:
        translation = self._translation(obj)
        return translation.display_name if translation else None

    def get_headline(self, obj) -> str:
        roles = list(obj.roles.all())
        if roles:
            lang = self._lang()
            labels = []
            for role in sorted(roles, key=lambda item: (item.order, item.key)):
                role_translation = get_translation_for(role, lang)
                if role_translation and role_translation.label:
                    labels.append(role_translation.label)
            if labels:
                return " · ".join(labels)

        translation = self._translation(obj)
        return translation.headline if translation else ""

    def get_summary(self, obj) -> str:
        translation = self._translation(obj)
        return translation.summary if translation else ""

    def get_content_language(self, obj) -> str:
        translation = self._translation(obj)
        return translation.language_code if translation else "en"


class ProfileTranslationSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProfileTranslation
        fields = ["language_code", "display_name", "headline", "summary"]
