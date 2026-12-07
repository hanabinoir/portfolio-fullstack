import json

import pytest
from django.contrib.auth import get_user_model
from django.test import Client

from apps.skills.models import Skill


@pytest.mark.django_db
def test_staff_user_can_create_and_list_experiences_via_admin_api():
    User = get_user_model()
    user = User.objects.create_user(
        username="admin",
        email="admin@example.com",
        password="secure-pass-123",
        is_staff=True,
        is_superuser=True,
    )

    client = Client()
    client.force_login(user)

    payload = {
        "slug": "platform-engineer",
        "role": "Platform Engineer",
        "title": "Platform Engineer",
        "overview": "Built resilient platform tooling.",
        "responsibilities": "Improved release pipelines.",
        "contributions": "Reduced deployment time.",
        "start_date": "2024-01-01",
        "end_date": "2024-12-31",
        "employer": "Example Org",
        "client": "Client Org",
        "is_published": True,
        "order": 1,
        "urls": [
            {
                "url_type": "repository",
                "label": "Source",
                "url": "https://example.com/repo",
                "order": 1,
            }
        ],
    }

    response = client.post(
        "/api/v1/admin/experiences/",
        data=json.dumps(payload),
        content_type="application/json",
    )

    assert response.status_code == 201
    body = response.json()
    assert body["slug"] == "platform-engineer"
    assert body["role"] == "Platform Engineer"

    list_response = client.get("/api/v1/admin/experiences/")
    assert list_response.status_code == 200
    items = list_response.json()
    assert any(item["slug"] == "platform-engineer" for item in items)


@pytest.mark.django_db
def test_admin_experience_create_allows_blank_slug():
    User = get_user_model()
    user = User.objects.create_user(
        username="slug-admin",
        email="slug-admin@example.com",
        password="secure-pass-123",
        is_staff=True,
        is_superuser=True,
    )

    client = Client()
    client.force_login(user)

    payload = {
        "slug": "",
        "role": "Platform Engineer",
        "title": "Platform Engineer",
        "overview": "",
        "responsibilities": "Shipped features.",
        "contributions": "",
        "start_date": "2024-01-01",
        "end_date": None,
        "employer": "Example Org",
        "client": "",
        "is_published": True,
        "order": 1,
        "urls": [],
        "language_code": "en",
    }

    response = client.post(
        "/api/v1/admin/experiences/?lang=en",
        data=json.dumps(payload),
        content_type="application/json",
    )
    assert response.status_code == 201
    assert response.json()["slug"] == "platform-engineer"


@pytest.mark.django_db
def test_admin_experience_create_without_employer_uses_default_organization():
    User = get_user_model()
    user = User.objects.create_user(
        username="employer-admin",
        email="employer-admin@example.com",
        password="secure-pass-123",
        is_staff=True,
        is_superuser=True,
    )

    client = Client()
    client.force_login(user)

    payload = {
        "role": "Independent Engineer",
        "title": "Independent Engineer",
        "overview": "",
        "responsibilities": "Delivered client work.",
        "contributions": "",
        "start_date": "2024-01-01",
        "end_date": None,
        "employer": "",
        "client": None,
        "is_published": True,
        "order": 1,
        "urls": [],
        "language_code": "en",
    }

    response = client.post(
        "/api/v1/admin/experiences/?lang=en",
        data=json.dumps(payload),
        content_type="application/json",
    )
    assert response.status_code == 201
    assert response.json()["employer"] == "Portfolio"


@pytest.mark.django_db
def test_admin_experience_list_orders_by_end_date_then_start_date():
    User = get_user_model()
    user = User.objects.create_user(
        username="order-admin",
        email="order-admin@example.com",
        password="secure-pass-123",
        is_staff=True,
        is_superuser=True,
    )

    client = Client()
    client.force_login(user)

    def create_experience(slug, start_date, end_date):
        payload = {
            "slug": slug,
            "role": f"Role {slug}",
            "title": f"Title {slug}",
            "overview": "Overview",
            "responsibilities": "Responsibilities",
            "contributions": "Contributions",
            "start_date": start_date,
            "end_date": end_date,
            "employer": "Example Org",
            "client": None,
            "is_published": True,
            "order": 1,
            "urls": [],
            "language_code": "en",
        }
        response = client.post(
            "/api/v1/admin/experiences/?lang=en",
            data=json.dumps(payload),
            content_type="application/json",
        )
        assert response.status_code == 201
        return response.json()["id"]

    older_id = create_experience("older-role", "2018-01-01", "2020-01-01")
    current_id = create_experience("current-role", "2023-01-01", None)
    recent_id = create_experience("recent-role", "2022-01-01", "2024-06-01")

    list_response = client.get("/api/v1/admin/experiences/?lang=en")
    assert list_response.status_code == 200
    ordered_ids = [item["id"] for item in list_response.json()]

    assert ordered_ids.index(current_id) < ordered_ids.index(recent_id)
    assert ordered_ids.index(recent_id) < ordered_ids.index(older_id)


@pytest.mark.django_db
def test_admin_experience_create_and_update_respect_language_code():
    User = get_user_model()
    user = User.objects.create_user(
        username="lang-admin",
        email="lang-admin@example.com",
        password="secure-pass-123",
        is_staff=True,
        is_superuser=True,
    )

    client = Client()
    client.force_login(user)

    create_payload = {
        "slug": "localized-role",
        "role": "Engineer",
        "title": "English title",
        "overview": "English overview",
        "responsibilities": "English responsibilities",
        "contributions": "English contributions",
        "start_date": "2024-01-01",
        "end_date": None,
        "employer": "Example Org",
        "client": None,
        "is_published": True,
        "order": 1,
        "urls": [],
        "language_code": "en",
    }

    create_response = client.post(
        "/api/v1/admin/experiences/?lang=en",
        data=json.dumps(create_payload),
        content_type="application/json",
    )
    assert create_response.status_code == 201
    experience_id = create_response.json()["id"]

    ja_response = client.patch(
        f"/api/v1/admin/experiences/{experience_id}/?lang=ja",
        data=json.dumps(
            {
                "title": "日本語タイトル",
                "overview": "日本語概要",
                "responsibilities": "日本語責務",
                "contributions": "日本語貢献",
                "language_code": "ja",
            }
        ),
        content_type="application/json",
    )
    assert ja_response.status_code == 200

    ja_read = client.get(f"/api/v1/admin/experiences/{experience_id}/?lang=ja")
    ja_body = ja_read.json()
    assert ja_body["title"] == "日本語タイトル"
    assert ja_body["content_language"] == "ja"

    en_read = client.get(f"/api/v1/admin/experiences/{experience_id}/?lang=en")
    en_body = en_read.json()
    assert en_body["title"] == "English title"
    assert en_body["content_language"] == "en"


@pytest.mark.django_db
def test_staff_user_can_update_and_delete_skill_via_admin_api():
    User = get_user_model()
    user = User.objects.create_user(
        username="skill-admin",
        email="skill-admin@example.com",
        password="secure-pass-123",
        is_staff=True,
        is_superuser=True,
    )

    skill = Skill.objects.create(
        name="TypeScript",
        slug="typescript",
        category="language",
        duration_months=36,
        is_featured=True,
        order=1,
    )

    client = Client()
    client.force_login(user)

    patch_response = client.patch(
        f"/api/v1/admin/skills/{skill.pk}/",
        data=json.dumps({
            "name": "TypeScript",
            "display_name": "TypeScript",
            "description": "Typed JavaScript for reliable systems.",
            "category": "language",
            "is_featured": True,
            "order": 2,
        }),
        content_type="application/json",
    )

    assert patch_response.status_code == 200
    assert patch_response.json()["display_name"] == "TypeScript"

    delete_response = client.delete(f"/api/v1/admin/skills/{skill.pk}/")
    assert delete_response.status_code == 204
    assert not Skill.objects.filter(pk=skill.pk).exists()
