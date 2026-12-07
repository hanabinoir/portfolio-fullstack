import type { ExperienceResponse } from "@/types/api";

/** Ongoing roles first (null end date), then newest end date, then newest start date. */
export function sortExperiencesByRecency(items: ExperienceResponse[]): ExperienceResponse[] {
  return [...items].sort((a, b) => {
    const endA = a.end_date ?? "9999-12-31";
    const endB = b.end_date ?? "9999-12-31";
    if (endA !== endB) {
      return endB.localeCompare(endA);
    }
    return b.start_date.localeCompare(a.start_date);
  });
}