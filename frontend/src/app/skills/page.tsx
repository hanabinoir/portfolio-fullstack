import { PortfolioShell } from "@/components/portfolio/portfolio-shell";
import { SkillsSection } from "@/components/portfolio/skills-section";
import { loadPublicList } from "@/lib/load-public-list";
import type { SkillResponse } from "@/types/api";
import { isLanguageCode } from "@/lib/i18n";

type SearchParams = Promise<{ lang?: string }>;

export default async function SkillsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const locale = isLanguageCode(params.lang) ? params.lang : "en";

  const skills = await loadPublicList<SkillResponse>("skills/", locale);

  return (
    <PortfolioShell locale={locale}>
      <SkillsSection
        locale={locale}
        skills={skills.items}
        failed={skills.failed}
      />
    </PortfolioShell>
  );
}