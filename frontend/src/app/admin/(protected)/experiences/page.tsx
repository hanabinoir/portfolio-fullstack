"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";

import { AdminIconButton } from "@/components/admin/admin-icon-button";
import { IconPencil, IconPlus } from "@/components/admin/admin-icons";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { formatDate } from "@/components/portfolio/portfolio-format";
import { listAdminExperiences } from "@/lib/admin-api";
import { messages } from "@/lib/i18n";
import { useAdminLanguage } from "@/lib/use-admin-language";
import type { ExperienceResponse, LanguageCode } from "@/types/api";

export default function AdminExperiencesPage() {
  const [language] = useAdminLanguage();
  const [items, setItems] = useState<ExperienceResponse[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const text = messages[language];

  useEffect(() => {
    const load = async () => {
      const next = await listAdminExperiences(language);
      setItems(next);
      setSelectedId(next[0]?.id ?? null);
    };

    void load();
  }, [language]);

  const expandedId = selectedId;

  return (
    <div className="section-stack">
      <AdminPageHeader
        eyebrow="Mission log"
        title="Experiences"
        actions={
          <AdminIconButton
            label="Create experience"
            variant="create"
            href="/admin/experiences/new"
          >
            <IconPlus />
          </AdminIconButton>
        }
      />

      {items.length === 0 ? (
        <div className="section-card empty-state">No experiences available.</div>
      ) : (
        <div className="admin-list">
          {items.map((item) => {
            const isExpanded = expandedId === item.id;
            const toggleExpanded = () =>
              setSelectedId((current) => (current === item.id ? null : item.id));

            return (
              <article
                key={item.id}
                className={`admin-accordion${isExpanded ? " is-expanded" : ""}`}
              >
                <div className="admin-accordion-header">
                  <div
                    className="admin-accordion-leading"
                    role="button"
                    tabIndex={0}
                    aria-expanded={isExpanded}
                    onClick={toggleExpanded}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter" && event.key !== " ") {
                        return;
                      }
                      event.preventDefault();
                      toggleExpanded();
                    }}
                  >
                    <div className="admin-accordion-title-row">
                      <h3>{item.title || item.role}</h3>
                      {isExpanded ? (
                        <span
                          className="admin-accordion-title-action"
                          onClick={(event) => event.stopPropagation()}
                          onKeyDown={(event) => event.stopPropagation()}
                        >
                          <AdminIconButton
                            label="Edit"
                            href={`/admin/experiences/${item.id}`}
                          >
                            <IconPencil />
                          </AdminIconButton>
                        </span>
                      ) : null}
                    </div>
                    <div className="admin-list-row-meta">{item.employer}</div>
                  </div>

                  <button
                    type="button"
                    className="admin-accordion-chevron"
                    aria-expanded={isExpanded}
                    aria-label={isExpanded ? "Collapse experience" : "Expand experience"}
                    onClick={toggleExpanded}
                  >
                    {isExpanded ? "−" : "+"}
                  </button>
                </div>

                {isExpanded ? (
                  <div className="admin-accordion-body">
                    <ExperienceDetail
                      experience={item}
                      language={language}
                      responsibilitiesTitle={text.responsibilitiesTitle}
                      contributionsTitle={text.contributionsTitle}
                      presentLabel={text.present}
                      fallbackLabel={text.englishFallback}
                    />
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ExperienceDetail({
  experience,
  language,
  responsibilitiesTitle,
  contributionsTitle,
  presentLabel,
  fallbackLabel,
}: {
  experience: ExperienceResponse;
  language: LanguageCode;
  responsibilitiesTitle: string;
  contributionsTitle: string;
  presentLabel: string;
  fallbackLabel: string;
}) {
  return (
    <div className="admin-accordion-detail experience-item">
      <div className="experience-meta">
        <span>{experience.employer}</span>
        <time dateTime={experience.start_date}>
          {formatDate(experience.start_date, language)}
          {" — "}
          {experience.end_date ? formatDate(experience.end_date, language) : presentLabel}
        </time>
      </div>

      {experience.client ? (
        <p className="muted-detail">Client: {experience.client}</p>
      ) : null}

      {experience.content_language !== language ? (
        <p className="fallback-note" role="note">
          {fallbackLabel}
        </p>
      ) : null}

      <p className="experience-role">{experience.role}</p>

      {experience.overview ? <MarkdownBlock content={experience.overview} /> : null}

      {experience.responsibilities ? (
        <section className="experience-block">
          <div className="experience-block-title">{responsibilitiesTitle}</div>
          <MarkdownBlock content={experience.responsibilities} />
        </section>
      ) : null}

      {experience.contributions ? (
        <section className="experience-block">
          <div className="experience-block-title">{contributionsTitle}</div>
          <MarkdownBlock content={experience.contributions} />
        </section>
      ) : null}

      {experience.skills.length > 0 ? (
        <ul className="experience-skills inline-list">
          {experience.skills.map((skill) => (
            <li key={skill.skill_name}>{skill.skill_name}</li>
          ))}
        </ul>
      ) : null}

      {experience.urls.length > 0 ? (
        <ul className="experience-links">
          {experience.urls.map((url) => (
            <li key={url.url}>
              <a href={url.url} target="_blank" rel="noreferrer">
                {url.label || url.url}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function MarkdownBlock({ content }: { content: string }) {
  return (
    <div className="experience-markdown markdown-preview">
      <ReactMarkdown remarkPlugins={[remarkBreaks]}>{content}</ReactMarkdown>
    </div>
  );
}