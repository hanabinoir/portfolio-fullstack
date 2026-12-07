import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import AdminExperienceEditPage from "./page";

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "exp-1" }),
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/lib/use-admin-language", () => ({
  useAdminLanguage: () => {
    const React = require("react") as typeof import("react");
    return React.useState<import("@/types/api").LanguageCode>("en");
  },
  useBeforeAdminLanguageChange: vi.fn(),
}));

vi.mock("@/lib/admin-api", () => ({
  getAdminExperience: vi.fn().mockResolvedValue({
    id: "exp-1",
    slug: "lead-platform-engineer",
    role: "Senior Software Engineer",
    title: "Lead Platform Engineer",
    overview: "",
    responsibilities: "",
    contributions: null,
    start_date: "2023-06-01",
    end_date: null,
    employer: "Example Company",
    client: null,
    urls: [],
    skills: [],
    content_language: "en",
  }),
  createAdminExperience: vi.fn(),
  updateAdminExperience: vi.fn().mockResolvedValue({}),
}));

describe("AdminExperienceEditPage", () => {
  it("loads experience into the editor", async () => {
    render(<AdminExperienceEditPage />);
    await waitFor(() => {
      expect(screen.getByDisplayValue("Lead Platform Engineer")).toBeTruthy();
    });
  });
});