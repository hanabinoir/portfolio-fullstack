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
});