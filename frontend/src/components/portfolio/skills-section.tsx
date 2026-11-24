import type { LanguageCode, SkillResponse } from "@/types/api";
import { messages } from "@/lib/i18n";
import {
  formatDuration,
  skillCategoryLabels,
} from "@/components/portfolio/portfolio-format";

interface SkillsSectionProps {
  locale: LanguageCode;
  skills: SkillResponse[];
  failed: boolean;
}

export function SkillsSection({ locale, skills, failed }: SkillsSectionProps) {
  const text = messages[locale];

  const groupedSkills = skills.reduce<Record<string, SkillResponse[]>>(
    (groups, skill) => {
      (groups[skill.category] ??= []).push(skill);
      return groups;
    },
    {},
  );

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
        <div className="skills-grid">
          {Object.entries(groupedSkills).map(([category, entries]) => (
            <section className="skill-category" key={category}>
              <h3>
                {skillCategoryLabels[locale][category] ?? category}
              </h3>
              <ul className="skill-list">
                {entries.map((skill) => (
                  <li key={skill.id}>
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
                    {skill.duration_months !== null && (
                      <span className="skill-duration">
                        {formatDuration(skill.duration_months, locale)}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <p className="empty-state">{text.noSkills}</p>
      )}
    </section>
  );
}