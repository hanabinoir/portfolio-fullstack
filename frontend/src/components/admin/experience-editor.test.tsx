import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

import {
  ExperienceEditor,
  createEmptyExperienceForm,
} from "@/components/admin/experience-editor";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

vi.mock("@/lib/admin-api", () => ({
  createAdminExperience: vi.fn().mockResolvedValue({}),
  updateAdminExperience: vi.fn().mockResolvedValue({}),
  getAdminExperience: vi.fn(),
}));

vi.mock("@/lib/use-admin-language", () => ({
  useAdminLanguage: () => {
    const React = require("react") as typeof import("react");
    return React.useState<import("@/types/api").LanguageCode>("en");
  },
  useBeforeAdminLanguageChange: vi.fn(),
}));

describe("ExperienceEditor", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-05-15T12:00:00"));
    push.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("defaults create form to today with currently working and disabled end date", () => {
    const form = createEmptyExperienceForm("en");
    expect(form.start_date).toBe("2026-05-15");
    expect(form.end_date).toBeNull();

    render(<ExperienceEditor mode="create" />);

    expect((screen.getByLabelText("Start date") as HTMLInputElement).value).toBe(
      "2026-05-15",
    );
    const endDate = screen.getByLabelText("End date") as HTMLInputElement;
    expect(endDate.disabled).toBe(true);
    expect((screen.getByLabelText("Currently working") as HTMLInputElement).checked).toBe(
      true,
    );
  });

  it("shows markdown source and live preview together", () => {
    render(<ExperienceEditor mode="create" />);

    const source = screen.getByLabelText("Overview Markdown source");
    const preview = screen.getByLabelText("Overview Markdown preview");
    fireEvent.change(source, {
      target: { value: "**Improved** reliability\nStill reliable" },
    });

    expect(preview.querySelector("strong")?.textContent).toBe("Improved");
    expect(screen.getByLabelText("Overview Markdown source")).toBeTruthy();
  });

  it("applies bold formatting from the toolbar", () => {
    render(<ExperienceEditor mode="create" />);

    const source = screen.getByLabelText("Overview Markdown source") as HTMLTextAreaElement;
    fireEvent.change(source, { target: { value: "reliable" } });
    source.setSelectionRange(0, 8);
    const overviewToolbar = screen.getByLabelText("Overview Markdown formatting");
    fireEvent.click(within(overviewToolbar).getByRole("button", { name: "Bold" }));

    expect((screen.getByLabelText("Overview Markdown source") as HTMLTextAreaElement).value).toBe(
      "**reliable**",
    );
    const preview = screen.getByLabelText("Overview Markdown preview");
    expect(preview.querySelector("strong")?.textContent).toBe("reliable");
  });

  it("discards without saving", () => {
    render(<ExperienceEditor mode="create" />);
    fireEvent.click(screen.getByRole("button", { name: "× Discard" }));
    expect(push).toHaveBeenCalledWith("/admin/experiences");
  });

  it("loads edit copy for the active language tab", async () => {
    vi.useRealTimers();
    const { getAdminExperience } = await import("@/lib/admin-api");
    vi.mocked(getAdminExperience).mockResolvedValue({
      id: "exp-1",
      slug: "lead",
      role: "Engineer",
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
    });

    render(<ExperienceEditor mode="edit" experienceId="exp-1" />);

    await waitFor(() => {
      expect(screen.getByDisplayValue("Lead Platform Engineer")).toBeTruthy();
    });
    expect(getAdminExperience).toHaveBeenCalledWith("exp-1", "en");
  });

  it("shows an error and stays on the page when save fails", async () => {
    vi.useRealTimers();
    const { getAdminExperience, updateAdminExperience } = await import("@/lib/admin-api");
    vi.mocked(getAdminExperience).mockResolvedValue({
      id: "exp-1",
      slug: "lead",
      role: "Engineer",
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
    });
    vi.mocked(updateAdminExperience).mockRejectedValue(new Error("CSRF Failed"));

    render(<ExperienceEditor mode="edit" experienceId="exp-1" />);
    await waitFor(() => {
      expect(screen.getByDisplayValue("Lead Platform Engineer")).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "Update experience" }));

    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toBe("CSRF Failed");
    });
    expect(push).not.toHaveBeenCalled();
  });
});