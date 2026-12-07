import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  createAdminExperience,
  prepareAdminExperiencePayload,
  updateAdminExperience,
} from "@/lib/admin-api";
import type { AdminExperienceFormData } from "@/types/api";

const samplePayload: AdminExperienceFormData = {
  slug: "sample",
  role: "Engineer",
  title: "Sample title",
  overview: "Overview",
  responsibilities: "Responsibilities",
  contributions: "",
  start_date: "2024-01-01",
  end_date: null,
  employer: "Employer",
  client: null,
  is_published: true,
  order: 1,
  urls: [],
  language_code: "en",
};

describe("prepareAdminExperiencePayload", () => {
  it("throws when slug cannot be derived", () => {
    expect(() =>
      prepareAdminExperiencePayload({
        ...samplePayload,
        slug: "",
        role: "   ",
        title: "   ",
      }),
    ).toThrow(/unable to derive a slug/i);
  });

  it("derives slug from role when slug is blank", () => {
    const prepared = prepareAdminExperiencePayload({
      ...samplePayload,
      slug: "",
      role: "Platform Engineer",
    });
    expect(prepared.slug).toBe("platform-engineer");
  });

  it("trims slug and text fields", () => {
    const prepared = prepareAdminExperiencePayload({
      ...samplePayload,
      slug: "  platform-engineer  ",
      role: "  Engineer ",
      title: "  Title ",
      employer: "  Org ",
    });
    expect(prepared.slug).toBe("platform-engineer");
    expect(prepared.role).toBe("Engineer");
    expect(prepared.title).toBe("Title");
    expect(prepared.employer).toBe("Org");
  });
});

describe("admin experience mutations", () => {
  beforeEach(() => {
    document.cookie = "csrftoken=test-csrf-token";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("sends CSRF token on update", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({
        id: "exp-1",
        slug: "sample",
        role: "Engineer",
        title: "Sample title",
        overview: "Overview",
        responsibilities: "Responsibilities",
        contributions: null,
        start_date: "2024-01-01",
        end_date: null,
        employer: "Employer",
        client: null,
        urls: [],
        skills: [],
        content_language: "en",
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await updateAdminExperience("exp-1", samplePayload);

    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(init.headers).toMatchObject({
      "X-CSRFToken": "test-csrf-token",
    });
    expect(init.method).toBe("PATCH");
  });

  it("sends CSRF token on create", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({
        id: "exp-new",
        slug: "sample",
        role: "Engineer",
        title: "Sample title",
        overview: "Overview",
        responsibilities: "Responsibilities",
        contributions: null,
        start_date: "2024-01-01",
        end_date: null,
        employer: "Employer",
        client: null,
        urls: [],
        skills: [],
        content_language: "en",
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await createAdminExperience(samplePayload);

    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(init.headers).toMatchObject({
      "X-CSRFToken": "test-csrf-token",
    });
    expect(init.method).toBe("POST");
  });

  it("throws before request when slug cannot be derived", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      createAdminExperience({
        ...samplePayload,
        slug: "",
        role: "   ",
        title: "   ",
      }),
    ).rejects.toThrow(/unable to derive a slug/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("throws on HTTP error instead of returning fallback data", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 403,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ detail: "CSRF Failed" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(updateAdminExperience("exp-1", samplePayload)).rejects.toThrow(
      "CSRF Failed",
    );
  });
});