import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import type { ExperienceResponse, LanguageCode } from "@/types/api";
import { messages } from "@/lib/i18n";
import { formatDate } from "@/components/portfolio/portfolio-format";

interface ExperiencesSectionProps {
  locale: LanguageCode;
  experiences: ExperienceResponse[];
  failed: boolean;
}

export function ExperiencesSection({
  locale,
  experiences,
  failed,
}: ExperiencesSectionProps) {
  const text = messages[locale];

  return (
    <section
      id="experiences"
      className="section-card"
      aria-labelledby="experiences-heading"
    >
      <div className="section-heading">
        <div>
          <span className="label">{text.sections.experiences.subtitle}</span>
          <h2 id="experiences-heading">{text.experiencesHeading}</h2>
        </div>
        <span className="section-index">02 / 03</span>
      </div>
      {failed ? (
        <p className="error-message" role="alert">
          {text.loadError}
        </p>
      ) : experiences.length > 0 ? (
        <div className="experience-list">
          {experiences.map((experience) => (
            <article className="experience-item" key={experience.id}>
              <div className="experience-meta">
                <span>{experience.employer}</span>
                <time dateTime={experience.start_date}>
                  {formatDate(experience.start_date, locale)}
                  {" — "}
                  {experience.end_date
                    ? formatDate(experience.end_date, locale)
                    : text.present}
                </time>
              </div>
              {experience.content_language !== locale && (
                <p className="fallback-note">{text.englishFallback}</p>
              )}
              <h3>{experience.title}</h3>
              <p className="experience-role">{experience.role}</p>
              {experience.overview && (
                <div className="experience-markdown">
                  <ReactMarkdown remarkPlugins={[remarkBreaks]}>
                    {experience.overview}
                  </ReactMarkdown>
                </div>
              )}
              {experience.responsibilities && (
                <div className="experience-block">
                  <div className="experience-block-title">
                    {text.responsibilitiesTitle}
                  </div>
                  <div className="experience-markdown">
                    <ReactMarkdown remarkPlugins={[remarkBreaks]}>
                      {experience.responsibilities}
                    </ReactMarkdown>
                  </div>
                </div>
              )}
              {experience.contributions && (
                <div className="experience-block">
                  <div className="experience-block-title">
                    {text.contributionsTitle}
                  </div>
                  <div className="experience-markdown">
                    <ReactMarkdown remarkPlugins={[remarkBreaks]}>
                      {experience.contributions}
                    </ReactMarkdown>
                  </div>
                </div>
              )}
              {experience.skills.length > 0 && (
                <ul className="inline-list experience-skills">
                  {experience.skills.map((skill) => (
                    <li key={skill.skill_name}>{skill.skill_name}</li>
                  ))}
                </ul>
              )}
              {experience.urls.length > 0 && (
                <ul className="experience-links">
                  {experience.urls.map((url) => (
                    <li key={url.url}>
                      <a href={url.url} target="_blank" rel="noreferrer">
                        {url.label ?? text.linkTypes[url.url_type]}
                        <span aria-hidden="true"> ↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-state">{text.noExperiences}</p>
      )}
    </section>
  );
}