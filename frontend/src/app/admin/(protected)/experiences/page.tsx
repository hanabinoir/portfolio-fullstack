"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";

import { AdminLanguageTabs } from "@/components/admin/admin-language-tabs";
import { formatDate } from "@/components/portfolio/portfolio-format";
import { deleteAdminExperience, listAdminExperiences } from "@/lib/admin-api";
import { messages } from "@/lib/i18n";
import { useAdminLanguage } from "@/lib/use-admin-language";
import type { ExperienceResponse, LanguageCode } from "@/types/api";

const cardStyle: React.CSSProperties = {
  borderRadius: 12,
  background: "rgba(15, 23, 42, 0.8)",
  border: "1px solid rgba(148, 163, 184, 0.2)",
  overflow: "hidden",
};

export default function AdminExperiencesPage() {
  const [language, setLanguage] = useAdminLanguage();
  const [items, setItems] = useState<ExperienceResponse[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("");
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

  const handleDelete = async (id: string) => {
    try {
      await deleteAdminExperience(id);
      setItems((current) => {
        const next = current.filter((item) => item.id !== id);
        setSelectedId((currentSelected) => {
          if (currentSelected !== id) {
            return currentSelected;
          }
          return next[0]?.id ?? null;
        });
        return next;
      });
      setStatus("Experience deleted.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to delete experience.");
    }
  };

  return (
    <div style={{ display: "grid", gap: 24 }}>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div>
          <p style={{ margin: 0, color: "#93c5fd", fontSize: 12, textTransform: "uppercase", letterSpacing: 1.5 }}>
            Manage experiences
          </p>
          <h1 style={{ margin: "8px 0 0", fontSize: 32 }}>Experiences</h1>
        </div>
        <Link href="/admin/experiences/new" style={{ ...buttonStyle, textDecoration: "none" }}>
          + Create
        </Link>
      </header>

      <AdminLanguageTabs language={language} onChange={setLanguage} />

      {status ? <div role="status" style={{ color: "#bfdbfe" }}>{status}</div> : null}

      {items.length === 0 ? (
        <div style={{ ...cardStyle, padding: 20 }}>No experiences available.</div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {items.map((item) => {
            const isExpanded = expandedId === item.id;
            return (
              <article
                key={item.id}
                style={{
                  ...cardStyle,
                  border: isExpanded
                    ? "1px solid rgba(96, 165, 250, 0.8)"
                    : cardStyle.border,
                  background: isExpanded
                    ? "rgba(15, 23, 42, 0.95)"
                    : cardStyle.background,
                }}
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() =>
                    setSelectedId((current) => (current === item.id ? null : item.id))
                  }
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 16,
                    padding: "18px 20px",
                    border: 0,
                    background: "transparent",
                    color: "#f8fafc",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 17 }}>{item.title || item.role}</div>
                    <div style={{ color: "#cbd5e1", marginTop: 4 }}>{item.employer}</div>
                  </div>
                  <span style={{ color: "#93c5fd", fontSize: 20, lineHeight: 1 }} aria-hidden="true">
                    {isExpanded ? "−" : "+"}
                  </span>
                </button>

                {isExpanded ? (
                  <div
                    style={{
                      display: "grid",
                      gap: 16,
                      padding: "0 20px 20px",
                      borderTop: "1px solid rgba(148, 163, 184, 0.2)",
                    }}
                  >
                    <ExperienceDetail
                      experience={item}
                      language={language}
                      responsibilitiesTitle={text.responsibilitiesTitle}
                      contributionsTitle={text.contributionsTitle}
                      presentLabel={text.present}
                      fallbackLabel={text.englishFallback}
                    />

                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <Link
                        href={`/admin/experiences/${item.id}`}
                        style={{ ...secondaryButtonStyle, textDecoration: "none" }}
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDelete(item.id)}
                        style={dangerButtonStyle}
                      >
                        Delete
                      </button>
                    </div>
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
    <div style={{ display: "grid", gap: 16, paddingTop: 16 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          color: "#cbd5e1",
          fontSize: 14,
        }}
      >
        <span>{experience.employer}</span>
        <time dateTime={experience.start_date}>
          {formatDate(experience.start_date, language)}
          {" — "}
          {experience.end_date ? formatDate(experience.end_date, language) : presentLabel}
        </time>
      </div>

      {experience.client ? (
        <div style={{ color: "#94a3b8", fontSize: 14 }}>Client: {experience.client}</div>
      ) : null}

      {experience.content_language !== language ? (
        <p style={{ margin: 0, color: "#fcd34d", fontSize: 14 }}>{fallbackLabel}</p>
      ) : null}

      <p style={{ margin: 0, color: "#93c5fd", fontSize: 16 }}>{experience.role}</p>

      {experience.overview ? <MarkdownBlock content={experience.overview} /> : null}

      {experience.responsibilities ? (
        <section style={{ display: "grid", gap: 8 }}>
          <h3
            style={{
              margin: 0,
              fontSize: 14,
              textTransform: "uppercase",
              letterSpacing: 1.2,
              color: "#93c5fd",
            }}
          >
            {responsibilitiesTitle}
          </h3>
          <MarkdownBlock content={experience.responsibilities} />
        </section>
      ) : null}

      {experience.contributions ? (
        <section style={{ display: "grid", gap: 8 }}>
          <h3
            style={{
              margin: 0,
              fontSize: 14,
              textTransform: "uppercase",
              letterSpacing: 1.2,
              color: "#93c5fd",
            }}
          >
            {contributionsTitle}
          </h3>
          <MarkdownBlock content={experience.contributions} />
        </section>
      ) : null}

      {experience.skills.length > 0 ? (
        <ul style={{ margin: 0, paddingLeft: 18, color: "#e2e8f0" }}>
          {experience.skills.map((skill) => (
            <li key={skill.skill_name}>{skill.skill_name}</li>
          ))}
        </ul>
      ) : null}

      {experience.urls.length > 0 ? (
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          {experience.urls.map((url) => (
            <li key={url.url}>
              <a href={url.url} target="_blank" rel="noreferrer" style={{ color: "#93c5fd" }}>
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
    <div className="markdown-preview" style={{ color: "#e2e8f0", overflowWrap: "anywhere" }}>
      <ReactMarkdown remarkPlugins={[remarkBreaks]}>{content}</ReactMarkdown>
    </div>
  );
}

const buttonStyle: React.CSSProperties = {
  width: "fit-content",
  padding: "12px 16px",
  border: 0,
  borderRadius: 10,
  background: "#2563eb",
  color: "#fff",
  fontWeight: 700,
  cursor: "pointer",
};

const secondaryButtonStyle: React.CSSProperties = {
  padding: "8px 12px",
  borderRadius: 10,
  border: "1px solid rgba(148, 163, 184, 0.3)",
  background: "transparent",
  color: "#e2e8f0",
  cursor: "pointer",
};

const dangerButtonStyle: React.CSSProperties = {
  padding: "8px 12px",
  borderRadius: 10,
  border: 0,
  background: "#dc2626",
  color: "#fff",
  cursor: "pointer",
};