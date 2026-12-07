import { sortExperiencesByRecency } from "@/lib/experience-sort";
import { toApiLanguage, withAdminLang } from "@/lib/language-code";
import type {
  AdminApiError,
  AdminExperienceFormData,
  LanguageCode,
  AdminPrivateProfileResponse,
  AdminProfileFormData,
  AdminProfileLinkInput,
  AdminSessionStatus,
  ProfileResponse,
  AdminSkillFormData,
  AdminMutationOutcome,
  ExperienceResponse,
  SkillResponse,
} from "@/types/api";

const browserBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1";
const internalBaseUrl =
  process.env.API_INTERNAL_URL ?? browserBaseUrl;

function getBaseUrl(): string {
  return typeof window === "undefined" ? internalBaseUrl : browserBaseUrl;
}

function getCookie(name: string): string | null {
  if (typeof document === "undefined") {
    return null;
  }

  const value = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(`${name}=`));

  return value ? decodeURIComponent(value.split("=").slice(1).join("=")) : null;
}

async function readCsrfToken(): Promise<string> {
  const existingToken = getCookie("csrftoken");
  if (existingToken) {
    return existingToken;
  }

  const baseOrigin = browserBaseUrl.replace(/\/api\/v1$/, "");
  const sessionUrl = new URL("/api/v1/auth/session/", baseOrigin);
  await fetch(sessionUrl, {
    credentials: "include",
    method: "GET",
  }).catch(() => undefined);

  return getCookie("csrftoken") ?? "";
}

function formatApiErrorMessage(payload: unknown, status: number): string {
  if (!payload || typeof payload !== "object") {
    return `Request failed with status ${status}`;
  }

  const record = payload as Record<string, unknown>;
  if (typeof record.detail === "string") {
    return record.detail;
  }
  if (typeof record.message === "string") {
    return record.message;
  }

  const fieldMessages: string[] = [];
  for (const [field, value] of Object.entries(record)) {
    if (field === "detail" || field === "message" || field === "field_errors") {
      continue;
    }
    if (Array.isArray(value)) {
      fieldMessages.push(`${field}: ${value.map(String).join(" ")}`);
    } else if (typeof value === "string") {
      fieldMessages.push(`${field}: ${value}`);
    }
  }

  return fieldMessages.length > 0
    ? fieldMessages.join("; ")
    : `Request failed with status ${status}`;
}

function toErrorPayload(response: Response): Promise<AdminApiError> {
  return response.json().then((payload) => ({
    code: "api_error",
    message: formatApiErrorMessage(payload, response.status),
    field_errors: payload?.field_errors,
  })) as Promise<AdminApiError>;
}

export function slugifyExperienceText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function prepareAdminExperiencePayload(
  payload: AdminExperienceFormData,
): AdminExperienceFormData {
  const role = payload.role.trim();
  const title = payload.title.trim();
  const slug =
    payload.slug.trim() ||
    slugifyExperienceText(role) ||
    slugifyExperienceText(title);

  if (!slug) {
    throw new Error(
      "Unable to derive a slug. Add a role or title so this experience can be saved.",
    );
  }

  return {
    ...payload,
    slug,
    role,
    title,
    employer: payload.employer.trim(),
    client: payload.client?.trim() ? payload.client.trim() : null,
  };
}

async function requestJson<T>(
  path: string,
  init: RequestInit = {},
  fallback?: T,
): Promise<T> {
  const baseUrl = getBaseUrl().replace(/\/$/, "");
  const url = new URL(`${baseUrl}/${path.replace(/^\//, "")}`);

  let receivedResponse = false;

  try {
    const response = await fetch(url, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
      },
    });
    receivedResponse = true;

    if (!response.ok) {
      const error = await toErrorPayload(response);
      throw new Error(error.message);
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) {
      return (fallback as T) ?? (true as unknown as T);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (!receivedResponse && fallback !== undefined) {
      return fallback;
    }

    throw new Error(
      error instanceof Error ? error.message : "Unknown API error",
    );
  }
}

export async function getAdminSessionStatus(): Promise<AdminSessionStatus> {
  return requestJson<AdminSessionStatus>(
    "/auth/session/",
    { method: "GET" },
    { authenticated: false, user: null },
  );
}

export async function loginAdmin(username: string, password: string): Promise<AdminSessionStatus> {
  const csrfToken = await readCsrfToken();

  return requestJson<AdminSessionStatus>(
    "/auth/login/",
    {
      method: "POST",
      headers: {
        "X-CSRFToken": csrfToken,
      },
      body: JSON.stringify({ username, password }),
    },
    { authenticated: false, user: null },
  );
}

export async function logoutAdmin(): Promise<void> {
  const csrfToken = await readCsrfToken();
  await requestJson<{ authenticated: boolean; user: null }>(
    "/auth/logout/",
    {
      method: "POST",
      headers: {
        "X-CSRFToken": csrfToken,
      },
    },
    { authenticated: false, user: null },
  );
}

export const demoPrivateProfile: AdminPrivateProfileResponse = {
  id: "private-profile-demo",
  profile: "profile-demo",
  address: "123 Example Street",
  phone_number: "+1 (555) 123-4567",
  citizenship: "United States",
  visa_type: "H-1B",
  visa_expiry_date: "2030-12-31",
};

export const demoExperienceList: ExperienceResponse[] = [
  {
    id: "exp-1",
    slug: "lead-platform-engineer",
    role: "Senior Software Engineer",
    title: "Lead Platform Engineer",
    overview: "Led platform reliability and developer experience improvements.",
    responsibilities: "Improved deployment pipelines and observability.",
    contributions: "Reduced incident recovery time and improved reliability.",
    start_date: "2023-06-01",
    end_date: null,
    employer: "Example Company",
    client: null,
    urls: [],
    skills: [{ skill_name: "TypeScript", order: 1 }],
    content_language: "en",
  },
  {
    id: "exp-2",
    slug: "full-stack-engineer",
    role: "Full-Stack Engineer",
    title: "Full-Stack Engineer",
    overview: "Built customer-facing features across the product stack.",
    responsibilities: "Developed APIs, UI features, and release automation.",
    contributions: "Improved conversion and reduced friction in onboarding.",
    start_date: "2021-01-01",
    end_date: "2023-05-31",
    employer: "Studio Example",
    client: "Product Team",
    urls: [],
    skills: [{ skill_name: "React", order: 1 }],
    content_language: "en",
  },
];

export const demoSkillList: SkillResponse[] = [
  {
    id: "skill-1",
    name: "TypeScript",
    slug: "typescript",
    category: "language",
    domain: "frontend",
    proficiency_level: "expert",
    experience_source: "professional",
    display_name: "TypeScript",
    description: "Typed JavaScript for reliable product development.",
    duration_months: 48,
    is_featured: true,
    order: 1,
    content_language: "en",
  },
  {
    id: "skill-2",
    name: "Next.js",
    slug: "nextjs",
    category: "framework",
    domain: "frontend",
    proficiency_level: "intermediate",
    experience_source: "professional",
    display_name: "Next.js",
    description: "Modern React web applications and product UX.",
    duration_months: 30,
    is_featured: true,
    order: 2,
    content_language: "en",
  },
];

export async function getAdminPrivateProfile(): Promise<AdminPrivateProfileResponse> {
  return requestJson<AdminPrivateProfileResponse>(
    "/admin/private-profile/",
    { method: "GET" },
    demoPrivateProfile,
  );
}

export async function saveAdminPrivateProfile(
  payload: Partial<AdminPrivateProfileResponse>,
): Promise<AdminPrivateProfileResponse> {
  return requestJson<AdminPrivateProfileResponse>(
    "/admin/private-profile/",
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
    { ...demoPrivateProfile, ...payload },
  );
}

export const demoPublicProfile: ProfileResponse = {
  id: "profile-demo",
  display_name: "Your Name",
  headline: "Senior product engineer",
  summary: "I build reliable software for product teams and design systems.",
  profile_picture_url: null,
  links: [
    {
      id: "link-linkedin-demo",
      link_type: "linkedin",
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/hanabinoir/",
      order: 1,
    },
    {
      id: "link-github-demo",
      link_type: "github",
      label: "GitHub",
      url: "https://github.com/hanabinoir",
      order: 2,
    },
  ],
  spoken_languages: [],
  content_language: "en",
};

export async function getAdminProfile(): Promise<ProfileResponse | null> {
  return requestJson<ProfileResponse | null>(
    "/admin/profile/",
    { method: "GET" },
    demoPublicProfile,
  );
}

export async function saveAdminProfile(
  payload: Partial<AdminProfileFormData>,
): Promise<ProfileResponse> {
  const csrfToken = await readCsrfToken();

  return requestJson<ProfileResponse>(
    "/admin/profile/",
    {
      method: "PATCH",
      headers: {
        "X-CSRFToken": csrfToken,
      },
      body: JSON.stringify(payload),
    },
    {
      ...demoPublicProfile,
      display_name: payload.display_name ?? demoPublicProfile.display_name,
      summary: payload.summary ?? demoPublicProfile.summary,
      profile_picture_url:
        payload.profile_picture_url ?? demoPublicProfile.profile_picture_url,
      links: payload.links ?? demoPublicProfile.links,
    },
  );
}

export async function listAdminProfileLinks(): Promise<AdminProfileLinkInput[]> {
  return requestJson<AdminProfileLinkInput[]>(
    "/admin/profile/links/",
    { method: "GET" },
    demoPublicProfile.links,
  );
}

export async function createAdminProfileLink(
  payload: AdminProfileLinkInput,
): Promise<AdminProfileLinkInput> {
  const csrfToken = await readCsrfToken();

  return requestJson<AdminProfileLinkInput>(
    "/admin/profile/links/",
    {
      method: "POST",
      headers: {
        "X-CSRFToken": csrfToken,
      },
      body: JSON.stringify(payload),
    },
    { ...payload, id: payload.id ?? `link-${Date.now()}` },
  );
}

export async function updateAdminProfileLink(
  id: string,
  payload: Partial<AdminProfileLinkInput>,
): Promise<AdminProfileLinkInput> {
  const csrfToken = await readCsrfToken();

  return requestJson<AdminProfileLinkInput>(
    `/admin/profile/links/${id}/`,
    {
      method: "PATCH",
      headers: {
        "X-CSRFToken": csrfToken,
      },
      body: JSON.stringify(payload),
    },
    {
      id,
      link_type: payload.link_type ?? "other",
      label: payload.label ?? "Link",
      url: payload.url ?? "https://example.com",
      order: payload.order ?? 1,
    },
  );
}

export async function deleteAdminProfileLink(id: string): Promise<boolean> {
  const csrfToken = await readCsrfToken();

  return requestJson<boolean>(
    `/admin/profile/links/${id}/`,
    {
      method: "DELETE",
      headers: {
        "X-CSRFToken": csrfToken,
      },
    },
    true,
  );
}

export async function listAdminExperiences(
  lang: LanguageCode = "en",
): Promise<ExperienceResponse[]> {
  const items = await requestJson<ExperienceResponse[]>(
    withAdminLang("/admin/experiences/", lang),
    { method: "GET" },
    sortExperiencesByRecency(demoExperienceList),
  );
  return sortExperiencesByRecency(items);
}

export async function getAdminExperience(
  id: string,
  lang: LanguageCode = "en",
): Promise<ExperienceResponse> {
  const fromDemo = demoExperienceList.find((item) => item.id === id);
  return requestJson<ExperienceResponse>(
    withAdminLang(`/admin/experiences/${id}/`, lang),
    { method: "GET" },
    fromDemo ?? {
      id,
      slug: "experience-detail",
      role: "Role",
      title: "Experience",
      overview: "",
      responsibilities: "",
      contributions: null,
      start_date: "2024-01-01",
      end_date: null,
      employer: "Employer",
      client: null,
      urls: [],
      skills: [],
      content_language: "en",
    },
  );
}

export async function createAdminExperience(
  payload: AdminExperienceFormData,
): Promise<ExperienceResponse> {
  const csrfToken = await readCsrfToken();
  const prepared = prepareAdminExperiencePayload(payload);
  const lang = prepared.language_code;
  return requestJson<ExperienceResponse>(
    withAdminLang("/admin/experiences/", lang),
    {
      method: "POST",
      headers: {
        "X-CSRFToken": csrfToken,
      },
      body: JSON.stringify({
        ...prepared,
        language_code: toApiLanguage(prepared.language_code),
      }),
    },
  );
}

export async function updateAdminExperience(
  id: string,
  payload: Partial<AdminExperienceFormData>,
): Promise<ExperienceResponse> {
  const csrfToken = await readCsrfToken();
  const prepared =
    payload.slug !== undefined && payload.role !== undefined
      ? prepareAdminExperiencePayload(payload as AdminExperienceFormData)
      : payload;
  const lang = prepared.language_code ?? "en";
  return requestJson<ExperienceResponse>(
    withAdminLang(`/admin/experiences/${id}/`, lang),
    {
      method: "PATCH",
      headers: {
        "X-CSRFToken": csrfToken,
      },
      body: JSON.stringify({
        ...prepared,
        ...(prepared.language_code
          ? { language_code: toApiLanguage(prepared.language_code) }
          : {}),
      }),
    },
  );
}

export async function deleteAdminExperience(id: string): Promise<boolean> {
  const csrfToken = await readCsrfToken();

  return requestJson<boolean>(`/admin/experiences/${id}/`, {
    method: "DELETE",
    headers: {
      "X-CSRFToken": csrfToken,
    },
  });
}

export async function listAdminSkills(): Promise<SkillResponse[]> {
  return requestJson<SkillResponse[]>(
    "/admin/skills/",
    { method: "GET" },
    demoSkillList,
  );
}

export async function createAdminSkill(
  payload: AdminSkillFormData,
): Promise<SkillResponse> {
  const csrfToken = await readCsrfToken();

  return requestJson<SkillResponse>("/admin/skills/", {
    method: "POST",
    headers: {
      "X-CSRFToken": csrfToken,
    },
    body: JSON.stringify(payload),
  });
}

export async function updateAdminSkill(
  id: string,
  payload: Partial<AdminSkillFormData>,
): Promise<SkillResponse> {
  const csrfToken = await readCsrfToken();

  return requestJson<SkillResponse>(`/admin/skills/${id}/`, {
    method: "PATCH",
    headers: {
      "X-CSRFToken": csrfToken,
    },
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminSkill(id: string): Promise<boolean> {
  const csrfToken = await readCsrfToken();

  return requestJson<boolean>(`/admin/skills/${id}/`, {
    method: "DELETE",
    headers: {
      "X-CSRFToken": csrfToken,
    },
  });
}

export function isAdminMutationResult<T>(
  value: AdminMutationOutcome<T>,
): value is { ok: true; data: T } {
  return value.ok === true;
}
