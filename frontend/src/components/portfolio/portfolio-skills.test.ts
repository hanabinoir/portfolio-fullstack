import { describe, expect, it } from "vitest";
import type { SkillResponse } from "@/types/api";
import {
  compareSkillsByExperience,
  intermediateSkillsForHeadline,
} from "@/components/portfolio/portfolio-skills";

const base: SkillResponse = {
  id: "1",
  name: "A",
  slug: "a",
  category: "language",
  domain: "frontend",
  proficiency_level: "intermediate",
  experience_source: "professional",
  display_name: "A",
  description: "",
  duration_months: 12,
  is_featured: false,
  order: 0,
  content_language: "en",
};

describe("compareSkillsByExperience", () => {
  it("sorts higher duration before lower duration", () => {
    const longer = { ...base, id: "2", duration_months: 48, display_name: "B" };
    expect(compareSkillsByExperience(base, longer)).toBeGreaterThan(0);
  });

  it("sorts professional duration before learning-only skills", () => {
    const learning = {
      ...base,
      id: "3",
      duration_months: null,
      experience_source: "non_professional" as const,
    };
    expect(compareSkillsByExperience(base, learning)).toBeLessThan(0);
  });
});

describe("intermediateSkillsForHeadline", () => {
  it("returns intermediate skills in matching domains for the headline key", () => {
    const skills: SkillResponse[] = [
      {
        ...base,
        id: "web-intermediate",
        display_name: "React",
        domain: "frontend",
        proficiency_level: "intermediate",
      },
      {
        ...base,
        id: "web-expert",
        display_name: "TypeScript Expert",
        domain: "frontend",
        proficiency_level: "expert",
      },
      {
        ...base,
        id: "mobile-intermediate",
        display_name: "Swift",
        domain: "ios",
        proficiency_level: "intermediate",
      },
      {
        ...base,
        id: "web-beginner",
        display_name: "CSS",
        domain: "frontend",
        proficiency_level: "beginner",
      },
    ];

    const result = intermediateSkillsForHeadline(skills, "web");
    expect(result.map((skill) => skill.display_name)).toEqual(["React"]);
  });

  it("treats missing proficiency as intermediate", () => {
    const skills: SkillResponse[] = [
      {
        ...base,
        id: "web-default",
        display_name: "Next.js",
        domain: "backend",
        proficiency_level: undefined,
      },
    ];

    expect(intermediateSkillsForHeadline(skills, "web").map((s) => s.display_name)).toEqual(
      ["Next.js"],
    );
  });

  it("returns an empty list for unknown headline keys", () => {
    expect(intermediateSkillsForHeadline([base], "unknown")).toEqual([]);
  });

  it("returns at most ten skills sorted by experience duration", () => {
    const skills = Array.from({ length: 12 }, (_, index) => ({
      ...base,
      id: `skill-${index}`,
      display_name: `Skill ${index}`,
      slug: `skill-${index}`,
      domain: "frontend" as const,
      duration_months: index * 6,
    }));

    const result = intermediateSkillsForHeadline(skills, "web");
    expect(result).toHaveLength(10);
    expect(result[0].display_name).toBe("Skill 11");
    expect(result[9].display_name).toBe("Skill 2");
  });

  it("resolves domain from slug when the API omits domain", () => {
    const skills: SkillResponse[] = [
      {
        ...base,
        id: "mobile-swiftui",
        display_name: "SwiftUI",
        slug: "swiftui",
        domain: undefined,
      },
    ];

    expect(intermediateSkillsForHeadline(skills, "mobile").map((s) => s.display_name)).toEqual(
      ["SwiftUI"],
    );
  });
});