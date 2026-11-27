import type { LanguageCode, SkillDomain, SkillResponse } from "@/types/api";
import { messages } from "@/lib/i18n";
import {
  formatDuration,
  skillCategoryLabels,
  skillDomainLabels,
  skillDomainOrder,
  skillKindOrder,
  skillProficiencyLabels,
} from "@/components/portfolio/portfolio-format";
import {
  partitionSkillsByExperience,
  sortSkillsByExperience,
} from "@/components/portfolio/portfolio-skills";

interface SkillsSectionProps {
  locale: LanguageCode;
  skills: SkillResponse[];
  failed: boolean;
}

function groupByDomainAndKind(skills: SkillResponse[]) {
  const grouped: Record<string, Record<string, SkillResponse[]>> = {};

  for (const skill of skills) {
    const domain = skill.domain ?? "frontend";
    const kind = skill.category ?? "other";
    grouped[domain] ??= {};
    grouped[domain][kind] ??= [];
    grouped[domain][kind].push(skill);
  }

  for (const domain of Object.keys(grouped)) {
    for (const kind of Object.keys(grouped[domain])) {
      grouped[domain][kind] = sortSkillsByExperience(grouped[domain][kind]);
    }
  }

  return grouped;
}

function SkillRow({
  locale,
  skill,
  text,
}: {
  locale: LanguageCode;
  skill: SkillResponse;
  text: (typeof messages)["en"];
}) {
  const showDuration =
    skill.duration_months != null && skill.duration_months > 0;
  const level = skill.proficiency_level ?? "intermediate";
  const proficiencyLabel =
    skillProficiencyLabels[locale][level] ?? level;

  return (
    <li>
      <div>
        <span>{skill.display_name}</span>
        {skill.content_language !== locale && (
          <span className="skill-fallback">
            {" "}
            · {text.englishFallback}
          </span>
        )}
        {skill.description && <p>{skill.description}</p>}
      </div>
      <div className="skill-meta">
        <span className="skill-level">{proficiencyLabel}</span>
        {showDuration ? (
          <span className="skill-duration">
            {formatDuration(skill.duration_months!, locale)}
          </span>
        ) : null}
      </div>
    </li>
  );
}

function SkillListBlock({
  locale,
  skills,
  title,
  text,
}: {
  locale: LanguageCode;
  skills: SkillResponse[];
  title?: string;
  text: (typeof messages)["en"];
}) {
  if (skills.length === 0) return null;

  return (
    <div className="skill-list-block">
      {title ? <h5 className="skill-subheading">{title}</h5> : null}
      <ul className="skill-list">
        {skills.map((skill) => (
          <SkillRow key={skill.id} locale={locale} skill={skill} text={text} />
        ))}
      </ul>
    </div>
  );
}

export function SkillsSection({ locale, skills, failed }: SkillsSectionProps) {
  const text = messages[locale];
  const domainLabels = skillDomainLabels[locale];
  const categoryLabels = skillCategoryLabels[locale];
  const grouped = groupByDomainAndKind(skills);

  return (
    <section
      id="skills"
      className="section-card"
      aria-labelledby="skills-heading"
    >
      <div className="section-heading">
        <div>
          <span className="label">{text.sections.skills.subtitle}</span>
          <h2 id="skills-heading">{text.skillsHeading}</h2>
        </div>
        <span className="section-index">03 / 03</span>
      </div>
      {failed ? (
        <p className="error-message" role="alert">
          {text.loadError}
        </p>
      ) : skills.length > 0 ? (
        <div className="skills-domains">
          {skillDomainOrder.map((domain) => {
            const kinds = grouped[domain];
            if (!kinds) return null;

            const hasAny = skillKindOrder.some((kind) => kinds[kind]?.length);
            if (!hasAny) return null;

            return (
              <section className="skill-domain" key={domain}>
                <h3 className="skill-domain-title">
                  {domainLabels[domain] ?? domain}
                </h3>
                <div className="skill-domain-kinds">
                  {skillKindOrder.map((kind) => {
                    const entries = kinds[kind];
                    if (!entries?.length) return null;

                    const { professional, learning } =
                      partitionSkillsByExperience(entries);

                    return (
                      <section className="skill-category" key={`${domain}-${kind}`}>
                        <h4>{categoryLabels[kind] ?? kind}</h4>
                        <SkillListBlock
                          locale={locale}
                          skills={professional}
                          text={text}
                        />
                        <SkillListBlock
                          locale={locale}
                          skills={learning}
                          title={text.learningSkillsHeading}
                          text={text}
                        />
                      </section>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <p className="empty-state">{text.noSkills}</p>
      )}
    </section>
  );
}