"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";

import { AdminLanguageTabs } from "@/components/admin/admin-language-tabs";
import {
  createAdminExperience,
  getAdminExperience,
  updateAdminExperience,
} from "@/lib/admin-api";
import { fromApiLanguage } from "@/lib/language-code";
import { localeNames } from "@/lib/i18n";
import { useAdminLanguage } from "@/lib/use-admin-language";
import type { AdminExperienceFormData, ExperienceResponse, LanguageCode } from "@/types/api";

function localDateISO(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

type LocalizedExperienceFields = Pick<
  AdminExperienceFormData,
  "title" | "overview" | "responsibilities" | "contributions" | "employer" | "client"
>;

export function createEmptyExperienceForm(language: LanguageCode): AdminExperienceFormData {
  return {
    slug: "",
    role: "",
    title: "",
    overview: "",
    responsibilities: "",
    contributions: "",
    start_date: localDateISO(),
    end_date: null,
    employer: "",
    client: null,
    is_published: true,
    order: 1,
    urls: [],
    language_code: language,
  };
}

function pickLocalizedFields(form: AdminExperienceFormData): LocalizedExperienceFields {
  return {
    title: form.title,
    overview: form.overview,
    responsibilities: form.responsibilities,
    contributions: form.contributions,
    employer: form.employer,
    client: form.client,
  };
}

function applyLocalizedFields(
  form: AdminExperienceFormData,
  localized: LocalizedExperienceFields,
  language: LanguageCode,
): AdminExperienceFormData {
  return {
    ...form,
    ...localized,
    language_code: language,
  };
}

export function experienceToFormData(
  item: ExperienceResponse,
  language: LanguageCode,
): AdminExperienceFormData {
  return {
    slug: item.slug,
    role: item.role,
    title: item.title,
    overview: item.overview,
    responsibilities: item.responsibilities,
    contributions: item.contributions ?? "",
    start_date: item.start_date,
    end_date: item.end_date,
    employer: item.employer,
    client: item.client,
    is_published: true,
    order: 1,
    urls: item.urls,
    language_code: language,
  };
}

export interface ExperienceEditorProps {
  mode: "create" | "edit";
  experienceId?: string;
}

export function ExperienceEditor({ mode, experienceId }: ExperienceEditorProps) {
  const router = useRouter();
  const [language, setLanguage] = useAdminLanguage();
  const [form, setForm] = useState<AdminExperienceFormData>(() =>
    createEmptyExperienceForm(language),
  );
  const [contentLanguage, setContentLanguage] = useState<LanguageCode | null>(null);
  const [status, setStatus] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingLanguage, setIsLoadingLanguage] = useState(mode === "edit");
  const localizedDrafts = useRef<Partial<Record<LanguageCode, LocalizedExperienceFields>>>({});
  const sharedSnapshot = useRef<AdminExperienceFormData | null>(null);

  const stashCurrentLocalizedDraft = useCallback(
    (lang: LanguageCode) => {
      localizedDrafts.current[lang] = pickLocalizedFields(form);
    },
    [form],
  );

  const loadExperienceForLanguage = useCallback(
    async (lang: LanguageCode) => {
      if (mode !== "edit" || !experienceId) {
        return;
      }

      const cached = localizedDrafts.current[lang];
      if (cached) {
        setForm((current) => applyLocalizedFields(current, cached, lang));
        setContentLanguage(lang);
        return;
      }

      setIsLoadingLanguage(true);
      try {
        const item = await getAdminExperience(experienceId, lang);
        const mappedLanguage = fromApiLanguage(item.content_language);
        setContentLanguage(mappedLanguage);
        setForm((current) => {
          const base = sharedSnapshot.current ?? experienceToFormData(item, lang);
          sharedSnapshot.current = {
            ...base,
            slug: item.slug,
            role: item.role,
            start_date: item.start_date,
            end_date: item.end_date,
            is_published: base.is_published,
            order: base.order,
            urls: item.urls,
          };
          return applyLocalizedFields(
            {
              ...sharedSnapshot.current,
              language_code: lang,
            },
            pickLocalizedFields(experienceToFormData(item, lang)),
            lang,
          );
        });
      } catch (error) {
        setStatus(error instanceof Error ? error.message : "Unable to load experience.");
      } finally {
        setIsLoadingLanguage(false);
      }
    },
    [experienceId, mode],
  );

  useEffect(() => {
    if (mode === "create") {
      setForm((current) => {
        const shared = {
          slug: current.slug,
          role: current.role,
          start_date: current.start_date,
          end_date: current.end_date,
          is_published: current.is_published,
          order: current.order,
          urls: current.urls,
        };
        const cached = localizedDrafts.current[language];
        if (cached) {
          return applyLocalizedFields(
            { ...createEmptyExperienceForm(language), ...shared },
            cached,
            language,
          );
        }
        return {
          ...createEmptyExperienceForm(language),
          ...shared,
          title: "",
          overview: "",
          responsibilities: "",
          contributions: "",
          employer: "",
          client: null,
        };
      });
      setContentLanguage(language);
      return;
    }

    void loadExperienceForLanguage(language);
  }, [language, loadExperienceForLanguage, mode]);

  const handleLanguageChange = (nextLanguage: LanguageCode) => {
    if (nextLanguage === language) {
      return;
    }

    stashCurrentLocalizedDraft(language);
    setLanguage(nextLanguage);
  };

  const currentlyWorking = form.end_date === null;

  const handleField = (
    key: keyof AdminExperienceFormData,
    value: string | boolean | number | null,
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleCurrentlyWorkingChange = (checked: boolean) => {
    setForm((current) => ({
      ...current,
      end_date: checked ? null : current.end_date ?? localDateISO(),
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setStatus("");

    const payload: AdminExperienceFormData = {
      ...form,
      language_code: language,
    };

    try {
      if (mode === "edit" && experienceId) {
        await updateAdminExperience(experienceId, payload);
      } else {
        await createAdminExperience(payload);
      }
      router.push("/admin/experiences");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to save experience.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscard = () => {
    router.push("/admin/experiences");
  };

  const showingFallback = contentLanguage !== null && contentLanguage !== language;

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: "grid",
        gap: 16,
        padding: 24,
        borderRadius: 16,
        background: "rgba(15, 23, 42, 0.8)",
        border: "1px solid rgba(148, 163, 184, 0.2)",
      }}
    >
      <AdminLanguageTabs language={language} onChange={handleLanguageChange} />

      {showingFallback ? (
        <p style={{ margin: 0, color: "#fcd34d", fontSize: 14 }}>
          No {localeNames[language]} copy yet. You are seeing {localeNames[contentLanguage]}{" "}
          fallback. Saving will write the {localeNames[language]} translation.
        </p>
      ) : null}

      {isLoadingLanguage ? <div style={{ color: "#cbd5e1" }}>Loading translation…</div> : null}

      <label style={{ display: "grid", gap: 8 }}>
        <span>Title</span>
        <input
          value={form.title}
          onChange={(event) => handleField("title", event.target.value)}
          style={inputStyle}
          disabled={isLoadingLanguage}
        />
      </label>

      <label style={{ display: "grid", gap: 8 }}>
        <span>Role</span>
        <input
          value={form.role}
          onChange={(event) => handleField("role", event.target.value)}
          style={inputStyle}
          disabled={isLoadingLanguage}
        />
      </label>

      <label style={{ display: "grid", gap: 8 }}>
        <span>Employer</span>
        <input
          value={form.employer}
          onChange={(event) => handleField("employer", event.target.value)}
          style={inputStyle}
          disabled={isLoadingLanguage}
        />
      </label>

      <label style={{ display: "grid", gap: 8 }}>
        <span>Client</span>
        <input
          value={form.client ?? ""}
          onChange={(event) => handleField("client", event.target.value || null)}
          style={inputStyle}
          disabled={isLoadingLanguage}
        />
      </label>

      <div style={{ display: "grid", gap: 16 }}>
        <label style={{ display: "grid", gap: 8 }}>
          <span>Start date</span>
          <input
            type="date"
            value={form.start_date}
            onChange={(event) => handleField("start_date", event.target.value)}
            style={inputStyle}
            disabled={isLoadingLanguage}
          />
        </label>

        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <input
            type="checkbox"
            checked={currentlyWorking}
            onChange={(event) => handleCurrentlyWorkingChange(event.target.checked)}
            disabled={isLoadingLanguage}
          />
          <span>Currently working</span>
        </label>

        <label style={{ display: "grid", gap: 8 }}>
          <span>End date</span>
          <input
            type="date"
            value={form.end_date ?? ""}
            disabled={currentlyWorking || isLoadingLanguage}
            onChange={(event) => handleField("end_date", event.target.value || null)}
            style={{
              ...inputStyle,
              opacity: currentlyWorking ? 0.5 : 1,
              cursor: currentlyWorking ? "not-allowed" : "text",
            }}
          />
        </label>
      </div>

      <MarkdownField
        label="Overview"
        value={form.overview}
        onChange={(value) => handleField("overview", value)}
        disabled={isLoadingLanguage}
      />

      <MarkdownField
        label="Responsibilities"
        value={form.responsibilities}
        onChange={(value) => handleField("responsibilities", value)}
        disabled={isLoadingLanguage}
      />

      <MarkdownField
        label="Contributions"
        value={form.contributions ?? ""}
        onChange={(value) => handleField("contributions", value)}
        disabled={isLoadingLanguage}
      />

      <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
        <input
          type="checkbox"
          checked={form.is_published}
          onChange={(event) => handleField("is_published", event.target.checked)}
          disabled={isLoadingLanguage}
        />
        <span>Published</span>
      </label>

      {status ? <div role="status" style={{ color: "#bfdbfe" }}>{status}</div> : null}

      <FormFooter>
        <button type="button" onClick={handleDiscard} style={secondaryButtonStyle}>
          × Discard
        </button>
        <button type="submit" disabled={isSaving || isLoadingLanguage} style={buttonStyle}>
          {mode === "edit" ? "Update experience" : "Create experience"}
        </button>
      </FormFooter>
    </form>
  );
}

function FormFooter({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap",
        paddingTop: 8,
      }}
    >
      {children}
    </div>
  );
}

function MarkdownField({
  label,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const fieldId = `experience-${label.toLowerCase()}`;
  const [showPreview, setShowPreview] = useState(false);

  return (
    <div style={{ display: "grid", gap: 8 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <label htmlFor={fieldId}>{label}</label>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14 }}>
          <input
            type="checkbox"
            checked={showPreview}
            onChange={(event) => setShowPreview(event.target.checked)}
            disabled={disabled}
          />
          <span>Show preview</span>
        </label>
      </div>

      {showPreview ? (
        <div
          className="markdown-preview"
          aria-label={`${label} Markdown preview`}
          style={{
            minHeight: 160,
            padding: "10px 12px",
            borderRadius: 10,
            border: "1px solid rgba(148, 163, 184, 0.3)",
            background: "#111827",
            color: "#e2e8f0",
            overflowWrap: "anywhere",
          }}
        >
          {value.trim() ? (
            <ReactMarkdown remarkPlugins={[remarkBreaks]}>{value}</ReactMarkdown>
          ) : (
            <p style={{ margin: 0, color: "#94a3b8" }}>Nothing to preview yet.</p>
          )}
        </div>
      ) : (
        <textarea
          id={fieldId}
          aria-label={`${label} Markdown source`}
          rows={6}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Write Markdown..."
          disabled={disabled}
          style={{ ...inputStyle, minHeight: 160, resize: "vertical" }}
        />
      )}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 10,
  border: "1px solid rgba(148, 163, 184, 0.3)",
  background: "#0f172a",
  color: "#f8fafc",
  boxSizing: "border-box",
};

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
  padding: "12px 16px",
  borderRadius: 10,
  border: "1px solid rgba(148, 163, 184, 0.3)",
  background: "transparent",
  color: "#e2e8f0",
  cursor: "pointer",
};