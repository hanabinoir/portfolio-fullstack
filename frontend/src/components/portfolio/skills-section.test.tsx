import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { SkillsSection } from "@/components/portfolio/skills-section";

describe("SkillsSection", () => {
  it("identifies English fallback content for a localized skills request", () => {
    render(
      <SkillsSection
        locale="ja"
        failed={false}
        skills={[
          {
            id: "skill-1",
            name: "TypeScript",
            slug: "typescript",
            category: "language",
            domain: "frontend",
            proficiency_level: "intermediate",
            experience_source: "professional",
            display_name: "TypeScript",
            description: "",
            duration_months: 18,
            is_featured: true,
            order: 1,
            content_language: "en",
          },
        ]}
      />,
    );

    expect(screen.getByText(/英語のコンテンツ/)).toBeTruthy();
    expect(screen.getByText("1年 6か月")).toBeTruthy();
  });
});