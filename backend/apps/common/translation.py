from collections.abc import Iterable

from apps.common.models import LANGUAGE_CODE_CHOICES


_LANGUAGE_ALIASES = {
    "zh-hant-tw": "zh-TW",
    "zh-hk": "zh-TW",
    "zh_tw": "zh-TW",
}


def normalize_language_code(value):
    candidate = str(value).strip().lower()
    return _LANGUAGE_ALIASES.get(candidate, candidate)


def get_requested_language(request=None, value=None, default="en"):
    if value is not None:
        candidate = normalize_language_code(value)
    elif request is not None:
        candidate = normalize_language_code(request.query_params.get("lang", default))
    else:
        candidate = default

    valid_codes = {code for code, _ in LANGUAGE_CODE_CHOICES}
    if candidate in valid_codes:
        return candidate
    return default


def get_translation_for(obj, requested_language, related_name="translations"):
    translations = getattr(obj, related_name, None)
    if translations is None:
        return None

    translation = translations.filter(language_code=requested_language).first()
    if translation is not None:
        return translation

    return translations.filter(language_code="en").first()


def ordered_items(items: Iterable, key_name: str = "order"):
    return sorted(items, key=lambda item: getattr(item, key_name, 0) or 0)
