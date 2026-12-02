import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProfileSection } from "@/components/portfolio/profile-section";

describe("ProfileSection", () => {
  it("shows an explicit error when the profile cannot be loaded", () => {
    render(<ProfileSection locale="ko" profile={null} skills={[]} failed />);

    expect(screen.getByRole("alert").textContent).toContain(
      "이 섹션을 불러올 수 없습니다.",
    );
  });

  it("renders profile links from the API beside the avatar", () => {
    render(
      <ProfileSection
        locale="en"
        failed={false}
        skills={[]}
        profile={{
          id: "profile-1",
          display_name: "Vincent Shen",
          headline: "Engineer",
          summary: "Summary",
          profile_picture_url: null,
          content_language: "en",
          links: [
            {
              id: "link-1",
              link_type: "linkedin",
              label: "LinkedIn",
              url: "https://www.linkedin.com/in/hanabinoir/",
              order: 1,
            },
          ],
          spoken_languages: [],
        }}
      />,
    );

    expect(screen.getByRole("link", { name: "LinkedIn" }).getAttribute("href")).toBe(
      "https://www.linkedin.com/in/hanabinoir/",
    );
  });

  it("lists intermediate web-domain skills under headlines without a Highlights label", () => {
    render(
      <ProfileSection
        locale="en"
        failed={false}
        skills={[
          {
            id: "skill-react",
            name: "react",
            slug: "react",
            category: "framework",
            domain: "frontend",
            proficiency_level: "intermediate",
            experience_source: "professional",
            display_name: "React",
            description: "",
            duration_months: 24,
            is_featured: true,
            order: 1,
            content_language: "en",
          },
          {
            id: "skill-rust",
            name: "rust",
            slug: "rust",
            category: "language",
            domain: "frontend",
            proficiency_level: "expert",
            experience_source: "professional",
            display_name: "Rust",
            description: "",
            duration_months: 12,
            is_featured: true,
            order: 2,
            content_language: "en",
          },
        ]}
        profile={{
          id: "profile-1",
          display_name: "Vincent Shen",
          headline: "Web Developer",
          headlines: [
            {
              key: "web",
              label: "Web Developer",
              short_label: "Web",
              summary: "Building web products.",
              order: 1,
            },
          ],
          summary: "Summary",
          profile_picture_url: null,
          content_language: "en",
          links: [],
          spoken_languages: [],
        }}
      />,
    );

    expect(screen.getByText("React")).toBeTruthy();
    expect(screen.queryByText("Rust")).toBeNull();
    expect(screen.queryByText("Highlights")).toBeNull();
    expect(document.querySelector(".experience-skills")).toBeTruthy();
  });
});