import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import AdminExperiencesPage from "./page";

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("@/lib/use-admin-language", () => ({
  useAdminLanguage: () => {
    const React = require("react") as typeof import("react");
    return React.useState<import("@/types/api").LanguageCode>("en");
  },
}));

vi.mock("@/lib/admin-api", () => ({
  createAdminExperience: vi.fn(),
  deleteAdminExperience: vi.fn(),
  listAdminExperiences: vi.fn().mockResolvedValue([
    {
      id: "exp-1",
      slug: "lead",
      role: "Engineer",
      title: "Lead Platform Engineer",
      overview: "Platform overview",
      responsibilities: "Ship features",
      contributions: null,
      start_date: "2023-06-01",
      end_date: null,
      employer: "Example Company",
      client: null,
      urls: [],
      skills: [],
      content_language: "en",
    },
    {
      id: "exp-2",
      slug: "full-stack",
      role: "Full-Stack Engineer",
      title: "Full-Stack Engineer",
      overview: "Other overview",
      responsibilities: "",
      contributions: null,
      start_date: "2021-01-01",
      end_date: "2023-05-31",
      employer: "Studio Example",
      client: null,
      urls: [],
      skills: [],
      content_language: "en",
    },
  ]),
  updateAdminExperience: vi.fn(),
}));

describe("AdminExperiencesPage", () => {
  it("shows list without inline editor and links to create page", async () => {
    render(<AdminExperiencesPage />);
    await screen.findByText("Platform overview");

    expect(screen.queryByLabelText("Overview Markdown source")).toBeNull();
    expect(screen.getByRole("link", { name: "Create experience" }).getAttribute("href")).toBe(
      "/admin/experiences/new",
    );
  });

  it("selects the first experience by default and updates detail when another is chosen", async () => {
    render(<AdminExperiencesPage />);
    await screen.findByText("Platform overview");

    expect(screen.queryByText("Other overview")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /Full-Stack Engineer/i }));
    expect(screen.getByText("Other overview")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Full-Stack Engineer/i }));
    expect(screen.queryByText("Other overview")).toBeNull();
  });
});