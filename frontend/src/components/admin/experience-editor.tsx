"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";

import {
  createAdminExperience,
  getAdminExperience,
  updateAdminExperience,
} from "@/lib/admin-api";
import { fromApiLanguage } from "@/lib/language-code";
import { localeNames } from "@/lib/i18n";
import { useAdminLanguage, useBeforeAdminLanguageChange } from "@/lib/use-admin-language";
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
  const [language] = useAdminLanguage();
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

  useBeforeAdminLanguageChange((from) => {
    stashCurrentLocalizedDraft(from);
  });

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
    <form className="admin-form" onSubmit={handleSubmit}>
      {showingFallback ? (
        <p className="fallback-note" role="note">
          No {localeNames[language]} copy yet. You are seeing {localeNames[contentLanguage]}{" "}
          fallback. Saving will write the {localeNames[language]} translation.
        </p>
      ) : null}

      {isLoadingLanguage ? <p className="empty-state">Loading translation…</p> : null}

      <label className="admin-field">
        <span>Title</span>
        <input
          className="admin-input"
          value={form.title}
          onChange={(event) => handleField("title", event.target.value)}
          disabled={isLoadingLanguage}
        />
      </label>

      <label className="admin-field">
        <span>Role</span>
        <input
          className="admin-input"
          value={form.role}
          onChange={(event) => handleField("role", event.target.value)}
          disabled={isLoadingLanguage}
        />
      </label>

      <label className="admin-field">
        <span>Employer</span>
        <input
          className="admin-input"
          value={form.employer}
          onChange={(event) => handleField("employer", event.target.value)}
          disabled={isLoadingLanguage}
        />
      </label>

      <label className="admin-field">
        <span>Client</span>
        <input
          className="admin-input"
          value={form.client ?? ""}
          onChange={(event) => handleField("client", event.target.value || null)}
          disabled={isLoadingLanguage}
        />
      </label>

      <div className="section-stack">
        <label className="admin-field">
          <span>Start date</span>
          <input
            type="date"
            className="admin-input"
            value={form.start_date}
            onChange={(event) => handleField("start_date", event.target.value)}
            disabled={isLoadingLanguage}
          />
        </label>

        <label className="admin-field-inline">
          <input
            type="checkbox"
            checked={currentlyWorking}
            onChange={(event) => handleCurrentlyWorkingChange(event.target.checked)}
            disabled={isLoadingLanguage}
          />
          <span>Currently working</span>
        </label>

        <label className="admin-field">
          <span>End date</span>
          <input
            type="date"
            className="admin-input"
            value={form.end_date ?? ""}
            disabled={currentlyWorking || isLoadingLanguage}
            onChange={(event) => handleField("end_date", event.target.value || null)}
            style={{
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

      <label className="admin-field-inline">
        <input
          type="checkbox"
          checked={form.is_published}
          onChange={(event) => handleField("is_published", event.target.checked)}
          disabled={isLoadingLanguage}
        />
        <span>Published</span>
      </label>

      {status ? (
        <p role="status" className="admin-status">
          {status}
        </p>
      ) : null}

      <div className="admin-form-footer">
        <button type="button" className="admin-button-secondary" onClick={handleDiscard}>
          × Discard
        </button>
        <button
          type="submit"
          className="admin-button-primary"
          disabled={isSaving || isLoadingLanguage}
        >
          {mode === "edit" ? "Update experience" : "Create experience"}
        </button>
      </div>
    </form>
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
    <div className="admin-field">
      <div className="admin-toolbar">
        <label className="admin-toolbar-title" htmlFor={fieldId}>
          {label}
        </label>
        <label className="admin-field-inline">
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
          className="markdown-preview admin-markdown-preview-box"
          aria-label={`${label} Markdown preview`}
        >
          {value.trim() ? (
            <ReactMarkdown remarkPlugins={[remarkBreaks]}>{value}</ReactMarkdown>
          ) : (
            <p className="empty-state">Nothing to preview yet.</p>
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
        />
      )}
    </div>
  );
}