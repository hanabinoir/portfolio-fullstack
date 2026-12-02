import { PortfolioShell } from "@/components/portfolio/portfolio-shell";
import { ExperiencesSection } from "@/components/portfolio/experiences-section";
import { loadPublicList } from "@/lib/load-public-list";
import type { ExperienceResponse } from "@/types/api";
import { isLanguageCode } from "@/lib/i18n";

type SearchParams = Promise<{ lang?: string }>;

export default async function ExperiencesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const locale = isLanguageCode(params.lang) ? params.lang : "en";

  const experiences = await loadPublicList<ExperienceResponse>(
    "experiences/",
    locale,
  );

  return (
    <PortfolioShell locale={locale}>
      <ExperiencesSection
        locale={locale}
        experiences={experiences.items}
        failed={experiences.failed}
      />
    </PortfolioShell>
  );
}