import { describe, expect, it } from "vitest";
import type { SkillResponse } from "@/types/api";
import { compareSkillsByExperience } from "@/components/portfolio/portfolio-skills";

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