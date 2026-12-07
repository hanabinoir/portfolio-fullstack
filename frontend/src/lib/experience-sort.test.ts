import { describe, expect, it } from "vitest";

import { sortExperiencesByRecency } from "@/lib/experience-sort";
import type { ExperienceResponse } from "@/types/api";

const base = {
  slug: "slug",
  role: "Role",
  title: "Title",
  overview: "",
  responsibilities: "",
  contributions: null,
  employer: "Employer",
  client: null,
  urls: [],
  skills: [],
  content_language: "en" as const,
};

describe("sortExperiencesByRecency", () => {
  it("puts ongoing roles first, then newest end date, then newest start date", () => {
    const items: ExperienceResponse[] = [
      {
        ...base,
        id: "older",
        start_date: "2018-01-01",
        end_date: "2020-01-01",
      },
      {
        ...base,
        id: "current",
        start_date: "2023-01-01",
        end_date: null,
      },
      {
        ...base,
        id: "recent",
        start_date: "2022-01-01",
        end_date: "2024-06-01",
      },
    ];

    expect(sortExperiencesByRecency(items).map((item) => item.id)).toEqual([
      "current",
      "recent",
      "older",
    ]);
  });
});