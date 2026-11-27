#!/usr/bin/env python3
"""Patch portfolio_seed.json with profile roles and skill domains."""

from __future__ import annotations

import json
import uuid
from pathlib import Path

FIXTURE = Path(__file__).resolve().parents[1] / "apps/profile/fixtures/portfolio_seed.json"

PROFILE_ID = "29566b8b-8172-49ce-826c-2de0a66d929d"
MOBILE_ROLE_ID = "f1a2b3c4-d5e6-4789-a012-3456789abcde"
WEB_ROLE_ID = "a9b8c7d6-e5f4-4321-b987-6543210fedcb"

DOMAIN_BY_SLUG: dict[str, str] = {
    "android": "android",
    "android-studio": "android",
    "aspnet": "backend",
    "avfoundation": "ios",
    "aws-ecr": "cross_platform",
    "c": "backend",
    "dagger": "android",
    "datagramsocket": "backend",
    "docker": "cross_platform",
    "expressjs": "backend",
    "firebase-crashlytics": "cross_platform",
    "gitlab": "cross_platform",
    "hilt": "android",
    "html": "frontend",
    "iis": "backend",
    "ios": "ios",
    "java": "android",
    "javascript": "frontend",
    "jetpack-compose": "android",
    "kotlin": "android",
    "laravel": "backend",
    "mysql": "backend",
    "objective-c": "ios",
    "php": "backend",
    "reactjs": "frontend",
    "redis": "backend",
    "retrofit": "android",
    "rxswift": "ios",
    "sass": "frontend",
    "sql": "backend",
    "swagger": "backend",
    "swift": "ios",
    "swiftui": "ios",
    "text-to-speech": "cross_platform",
    "uikit": "ios",
    "vuejs": "frontend",
    "wear-os": "android",
    "websocket": "frontend",
    "wkwebview": "ios",
    "xcode": "ios",
}

PROFESSIONAL_IOS_ANDROID = {
    "swift",
    "objective-c",
    "swiftui",
    "uikit",
    "kotlin",
    "java",
    "android",
    "jetpack-compose",
    "retrofit",
    "rxswift",
    "xcode",
    "android-studio",
}

PROFESSIONAL_WEB = {
    "javascript",
    "reactjs",
    "vuejs",
    "php",
    "laravel",
    "expressjs",
    "mysql",
    "redis",
    "docker",
    "gitlab",
}

FEATURED_SLUGS = {
    "swift",
    "kotlin",
    "swiftui",
    "uikit",
    "jetpack-compose",
    "reactjs",
    "javascript",
    "docker",
}

DURATION_BY_SLUG: dict[str, int] = {
    "swift": 60,
    "objective-c": 48,
    "swiftui": 36,
    "uikit": 60,
    "rxswift": 48,
    "kotlin": 24,
    "java": 24,
    "android": 24,
    "jetpack-compose": 18,
    "retrofit": 24,
    "javascript": 36,
    "reactjs": 30,
    "vuejs": 18,
    "php": 24,
    "laravel": 18,
    "docker": 18,
    "mysql": 24,
}


def proficiency_for(slug: str) -> str:
    months = DURATION_BY_SLUG.get(slug)
    if months is None:
        return "beginner"
    if months >= 48:
        return "expert"
    if months >= 24:
        return "intermediate"
    return "beginner"


def experience_source_for(slug: str) -> str:
    if slug in DURATION_BY_SLUG:
        return "professional"
    if slug in PROFESSIONAL_IOS_ANDROID or slug in PROFESSIONAL_WEB:
        return "non_professional"
    return "non_professional"


def main() -> None:
    data = json.loads(FIXTURE.read_text())
    out: list[dict] = []
    role_inserted = False

    for entry in data:
        if entry["model"] == "profile.profiletranslation":
            if entry["fields"]["language_code"] == "en":
                entry["fields"]["headline"] = ""
                entry["fields"]["summary"] = (
                    "iOS/Android and web engineer with approximately five years of "
                    "hands-on product experience in Japan."
                )
            elif entry["fields"]["language_code"] == "ja":
                entry["fields"]["headline"] = ""
                entry["fields"]["summary"] = (
                    "日本で約5年の実務経験を持つ、iOS/AndroidおよびWebエンジニアです。"
                )

        if entry["model"] == "skills.skill":
            slug = entry["fields"]["slug"]
            entry["fields"]["domain"] = DOMAIN_BY_SLUG.get(slug, "frontend")
            entry["fields"]["proficiency_level"] = proficiency_for(slug)
            entry["fields"]["experience_source"] = experience_source_for(slug)
            entry["fields"]["duration_months"] = DURATION_BY_SLUG.get(slug)
            entry["fields"]["is_featured"] = slug in FEATURED_SLUGS

        out.append(entry)

        if not role_inserted and entry["model"] == "profile.profiletranslation":
            if entry["fields"]["language_code"] == "ja":
                role_inserted = True
                out.extend(
                    [
                        {
                            "model": "profile.profilerole",
                            "pk": MOBILE_ROLE_ID,
                            "fields": {
                                "created_at": entry["fields"]["created_at"],
                                "updated_at": entry["fields"]["updated_at"],
                                "profile": PROFILE_ID,
                                "key": "mobile",
                                "order": 0,
                            },
                        },
                        {
                            "model": "profile.profilerole",
                            "pk": WEB_ROLE_ID,
                            "fields": {
                                "created_at": entry["fields"]["created_at"],
                                "updated_at": entry["fields"]["updated_at"],
                                "profile": PROFILE_ID,
                                "key": "web",
                                "order": 1,
                            },
                        },
                        {
                            "model": "profile.profileroletranslation",
                            "pk": str(uuid.uuid4()),
                            "fields": {
                                "created_at": entry["fields"]["created_at"],
                                "updated_at": entry["fields"]["updated_at"],
                                "role": MOBILE_ROLE_ID,
                                "language_code": "en",
                                "label": "iOS/Android Developer",
                                "short_label": "Mobile",
                            },
                        },
                        {
                            "model": "profile.profileroletranslation",
                            "pk": str(uuid.uuid4()),
                            "fields": {
                                "created_at": entry["fields"]["created_at"],
                                "updated_at": entry["fields"]["updated_at"],
                                "role": MOBILE_ROLE_ID,
                                "language_code": "ja",
                                "label": "iOS/Androidエンジニア",
                                "short_label": "モバイル",
                            },
                        },
                        {
                            "model": "profile.profileroletranslation",
                            "pk": str(uuid.uuid4()),
                            "fields": {
                                "created_at": entry["fields"]["created_at"],
                                "updated_at": entry["fields"]["updated_at"],
                                "role": WEB_ROLE_ID,
                                "language_code": "en",
                                "label": "Web Developer",
                                "short_label": "Web",
                            },
                        },
                        {
                            "model": "profile.profileroletranslation",
                            "pk": str(uuid.uuid4()),
                            "fields": {
                                "created_at": entry["fields"]["created_at"],
                                "updated_at": entry["fields"]["updated_at"],
                                "role": WEB_ROLE_ID,
                                "language_code": "ja",
                                "label": "Webエンジニア",
                                "short_label": "Web",
                            },
                        },
                    ]
                )

    FIXTURE.write_text(json.dumps(out, indent=2) + "\n")
    print(f"Patched {FIXTURE}")


if __name__ == "__main__":
    main()