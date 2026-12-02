import type { ProfileResponse } from "@/types/api";

const PROFILE_LINK_ICONS: Partial<Record<string, string>> = {
  github: "/images/github.png",
  linkedin: "/images/linkedin.png",
};

export function sortedProfileLinks(
  links: ProfileResponse["links"] | undefined,
): ProfileResponse["links"] {
  return [...(links ?? [])].sort((left, right) => left.order - right.order);
}

export function profileLinkIconSrc(linkType: string): string | null {
  return PROFILE_LINK_ICONS[linkType] ?? null;
}