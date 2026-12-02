import type { SkillProficiency, SkillResponse } from "@/types/api";
import {
  resolveSkillDomain,
  roleSkillDomains,
} from "@/components/portfolio/portfolio-format";

const proficiencyRank: Record<SkillProficiency, number> = {
  expert: 3,
  intermediate: 2,
  beginner: 1,
};

export function hasProfessionalDuration(skill: SkillResponse): boolean {
  return skill.duration_months != null && skill.duration_months > 0;
}

export function compareSkillsByExperience(
  a: SkillResponse,
  b: SkillResponse,
): number {
  const hasA = hasProfessionalDuration(a);
  const hasB = hasProfessionalDuration(b);
  if (hasA !== hasB) return hasB ? 1 : -1;

  const durA = a.duration_months ?? 0;
  const durB = b.duration_months ?? 0;
  if (durA !== durB) return durB - durA;

  const proficiencyDelta =
    proficiencyRank[b.proficiency_level ?? "intermediate"] -
    proficiencyRank[a.proficiency_level ?? "intermediate"];
  if (proficiencyDelta !== 0) return proficiencyDelta;

  if (a.order !== b.order) return a.order - b.order;
  return a.display_name.localeCompare(b.display_name);
}

export function sortSkillsByExperience(skills: SkillResponse[]): SkillResponse[] {
  return [...skills].sort(compareSkillsByExperience);
}

export function intermediateSkillsForHeadline(
  skills: SkillResponse[],
  headlineKey: string,
): SkillResponse[] {
  const domains = roleSkillDomains[headlineKey];
  if (!domains) return [];

  const matched = skills.filter((skill) => {
    const domain = resolveSkillDomain(skill);
    return (
      domain != null &&
      domains.includes(domain) &&
      (skill.proficiency_level ?? "intermediate") === "intermediate"
    );
  });

  return sortSkillsByExperience(matched).slice(0, 10);
}

export function partitionSkillsByExperience(skills: SkillResponse[]): {
  professional: SkillResponse[];
  learning: SkillResponse[];
} {
  const sorted = sortSkillsByExperience(skills);
  const professional: SkillResponse[] = [];
  const learning: SkillResponse[] = [];

  for (const skill of sorted) {
    if (
      skill.experience_source === "non_professional" || !hasProfessionalDuration(skill)
    ) {
      learning.push(skill);
    } else {
      professional.push(skill);
    }
  }

  return { professional, learning };
}