import { PortfolioShell } from "@/components/portfolio/portfolio-shell";
import { ProfileSection } from "@/components/portfolio/profile-section";
import { loadPublicList } from "@/lib/load-public-list";
import type { ProfileResponse, SkillResponse } from "@/types/api";
import { isLanguageCode } from "@/lib/i18n";

type SearchParams = Promise<{ lang?: string }>;

export default async function HomePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const locale = isLanguageCode(params.lang) ? params.lang : "en";

  const [profile, skills] = await Promise.all([
    loadPublicList<ProfileResponse>("profile/", locale),
    loadPublicList<SkillResponse>("skills/", locale),
  ]);

  return (
    <PortfolioShell locale={locale}>
      <ProfileSection
        locale={locale}
        profile={profile.items[0] ?? null}
        skills={skills.items}
        failed={profile.failed}
      />
    </PortfolioShell>
  );
}