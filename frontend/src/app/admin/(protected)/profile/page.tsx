"use client";

import { useEffect, useState } from "react";

import {
  createAdminProfileLink,
  deleteAdminProfileLink,
  getAdminPrivateProfile,
  getAdminProfile,
  saveAdminPrivateProfile,
  saveAdminProfile,
  updateAdminProfileLink,
} from "@/lib/admin-api";
import type {
  AdminPrivateProfileResponse,
  AdminProfileFormData,
  AdminProfileLinkInput,
} from "@/types/api";

const emptyForm: AdminProfileFormData = {
  profile_picture_url: "",
  is_active: true,
  display_name: "Your Name",
  headline: "Senior product engineer",
  summary: "I build reliable software for product teams and design systems.",
  links: [
    {
      link_type: "linkedin",
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/hanabinoir/",
      order: 1,
    },
    {
      link_type: "github",
      label: "GitHub",
      url: "https://github.com/hanabinoir",
      order: 2,
    },
  ],
  spoken_languages: [
    { language_name: "English", proficiency_level: "native", order: 1 },
    { language_name: "Japanese", proficiency_level: "business", order: 2 },
  ],
};

const emptyLink: AdminProfileLinkInput = {
  link_type: "website",
  label: "Website",
  url: "",
  order: 1,
};

export default function AdminProfilePage() {
  const [form, setForm] = useState<AdminProfileFormData>(emptyForm);
  const [selectedLinkIndex, setSelectedLinkIndex] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState<string>("");

  useEffect(() => {
    const load = async () => {
      try {
        const [profile, privateProfile] = await Promise.all([
          getAdminProfile(),
          getAdminPrivateProfile(),
        ]);

        if (profile) {
          setForm((current) => ({
            ...current,
            profile_picture_url: profile.profile_picture_url ?? "",
            is_active: true,
            display_name: profile.display_name ?? current.display_name,
            headline: profile.headline ?? current.headline,
            summary: profile.summary ?? current.summary,
            links:
              profile.links.length > 0
                ? profile.links.map((link) => ({
                    id: link.id,
                    link_type: link.link_type as AdminProfileLinkInput["link_type"],
                    label: link.label,
                    url: link.url,
                    order: link.order,
                  }))
                : current.links,
            spoken_languages: profile.spoken_languages.length
              ? profile.spoken_languages
              : current.spoken_languages,
          }));
        }

        setForm((current) => ({
          ...current,
          address: privateProfile?.address ?? "",
          phone_number: privateProfile?.phone_number ?? "",
          citizenship: privateProfile?.citizenship ?? "",
          visa_type: privateProfile?.visa_type ?? "",
          visa_expiry_date: privateProfile?.visa_expiry_date ?? null,
        }));
      } catch {
        setForm(emptyForm);
      }
    };

    void load();
  }, []);

  const handleField = (key: keyof AdminProfileFormData, value: string | boolean) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleLinkField = (
    index: number,
    key: keyof AdminProfileLinkInput,
    value: string | number,
  ) => {
    const next = [...form.links];
    next[index] = { ...next[index], [key]: value };
    setForm((current) => ({ ...current, links: next }));
  };

  const handleAddLink = () => {
    setForm((current) => ({
      ...current,
      links: [
        ...current.links,
        {
          ...emptyLink,
          order: current.links.length + 1,
        },
      ],
    }));
    setSelectedLinkIndex(form.links.length);
  };

  const handleRemoveLink = async (index: number) => {
    const link = form.links[index];
    setStatus("");

    try {
      if (link.id) {
        await deleteAdminProfileLink(link.id);
      }

      setForm((current) => ({
        ...current,
        links: current.links
          .filter((_, linkIndex) => linkIndex !== index)
          .map((item, linkIndex) => ({ ...item, order: linkIndex + 1 })),
      }));
      setSelectedLinkIndex(null);
      setStatus("Link removed.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to remove link.");
    }
  };

  const handleSaveLink = async (index: number) => {
    const link = form.links[index];
    setStatus("");

    try {
      const payload = {
        link_type: link.link_type,
        label: link.label,
        url: link.url,
        order: link.order,
      };

      const saved = link.id
        ? await updateAdminProfileLink(link.id, payload)
        : await createAdminProfileLink(payload);

      const next = [...form.links];
      next[index] = {
        ...link,
        ...saved,
        link_type: saved.link_type as AdminProfileLinkInput["link_type"],
      };
      setForm((current) => ({ ...current, links: next }));
      setStatus(link.id ? "Link updated." : "Link created.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to save link.");
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setStatus("");

    try {
      const [savedProfile] = await Promise.all([
        saveAdminProfile({
          profile_picture_url: form.profile_picture_url,
          is_active: form.is_active,
          display_name: form.display_name,
          headline: form.headline,
          summary: form.summary,
          links: form.links,
        }),
        saveAdminPrivateProfile({
          address: form.address ?? "",
          phone_number: form.phone_number ?? "",
          citizenship: form.citizenship ?? "",
          visa_type: form.visa_type ?? "",
          visa_expiry_date: form.visa_expiry_date ?? null,
        } satisfies Partial<AdminPrivateProfileResponse>),
      ]);

      setForm((current) => ({
        ...current,
        display_name: savedProfile.display_name,
        headline: savedProfile.headline,
        summary: savedProfile.summary,
        profile_picture_url: savedProfile.profile_picture_url,
        links: savedProfile.links.map((link) => ({
          id: link.id,
          link_type: link.link_type as AdminProfileLinkInput["link_type"],
          label: link.label,
          url: link.url,
          order: link.order,
        })),
      }));
      setStatus("Profile saved successfully.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to save profile.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <header>
        <p style={{ margin: 0, color: "#93c5fd", fontSize: 12, textTransform: "uppercase", letterSpacing: 1.5 }}>
          Manage profile
        </p>
        <h1 style={{ margin: "8px 0 0", fontSize: 32 }}>Profile</h1>
      </header>

      <form
        onSubmit={handleSubmit}
        style={{ display: "grid", gap: 24, background: "rgba(15, 23, 42, 0.8)", border: "1px solid rgba(148, 163, 184, 0.2)", borderRadius: 16, padding: 24 }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
          <label style={{ display: "grid", gap: 8 }}>
            <span>Display name</span>
            <input
              value={form.display_name}
              onChange={(event) => handleField("display_name", event.target.value)}
              style={inputStyle}
            />
          </label>

          <label style={{ display: "grid", gap: 8 }}>
            <span>Profile picture URL</span>
            <input
              value={form.profile_picture_url ?? ""}
              onChange={(event) => handleField("profile_picture_url", event.target.value)}
              style={inputStyle}
            />
          </label>
        </div>

        <label style={{ display: "grid", gap: 8 }}>
          <span>Headline</span>
          <input
            value={form.headline}
            onChange={(event) => handleField("headline", event.target.value)}
            style={inputStyle}
          />
        </label>

        <label style={{ display: "grid", gap: 8 }}>
          <span>Summary</span>
          <textarea
            rows={6}
            value={form.summary}
            onChange={(event) => handleField("summary", event.target.value)}
            style={{ ...inputStyle, resize: "vertical" }}
          />
        </label>

        <div style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <div style={{ fontWeight: 600 }}>Profile links</div>
            <button type="button" onClick={handleAddLink} style={secondaryButtonStyle}>
              Add link
            </button>
          </div>

          {form.links.map((link, index) => (
            <ProfileLinkEditorRow
              key={link.id ?? `link-row-${index}`}
              index={index}
              link={link}
              selected={selectedLinkIndex === index}
              onSelect={() => setSelectedLinkIndex(index)}
              onLabelChange={(value) => handleLinkField(index, "label", value)}
              onTypeChange={(value) =>
                handleLinkField(index, "link_type", value as AdminProfileLinkInput["link_type"])
              }
              onUrlChange={(value) => handleLinkField(index, "url", value)}
              onOrderChange={(value) => handleLinkField(index, "order", value)}
              onSave={() => void handleSaveLink(index)}
              onRemove={() => void handleRemoveLink(index)}
            />
          ))}
        </div>

        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(event) => handleField("is_active", event.target.checked)}
          />
          <span>Profile is active</span>
        </label>

        {status ? (
          <div role="status" style={{ color: "#bfdbfe" }}>
            {status}
          </div>
        ) : null}

        <button type="submit" disabled={isSaving} style={{ ...buttonStyle, opacity: isSaving ? 0.7 : 1 }}>
          {isSaving ? "Saving..." : "Save profile"}
        </button>
      </form>
    </div>
  );
}

function ProfileLinkEditorRow({
  index,
  link,
  selected,
  onSelect,
  onLabelChange,
  onTypeChange,
  onUrlChange,
  onOrderChange,
  onSave,
  onRemove,
}: {
  index: number;
  link: AdminProfileLinkInput;
  selected: boolean;
  onSelect: () => void;
  onLabelChange: (value: string) => void;
  onTypeChange: (value: string) => void;
  onUrlChange: (value: string) => void;
  onOrderChange: (value: number) => void;
  onSave: () => void;
  onRemove: () => void;
}) {
  return (
    <div
      onFocus={onSelect}
      style={{
        display: "grid",
        gap: 12,
        padding: 14,
        borderRadius: 12,
        border: selected ? "1px solid rgba(96, 165, 250, 0.6)" : "1px solid rgba(148, 163, 184, 0.2)",
        background: "rgba(15, 23, 42, 0.55)",
      }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12 }}>
        <input value={link.label} onChange={(event) => onLabelChange(event.target.value)} placeholder="Label" style={inputStyle} />
        <select
          value={link.link_type}
          onChange={(event) => onTypeChange(event.target.value)}
          style={inputStyle}
        >
          <option value="website">Website</option>
          <option value="github">GitHub</option>
          <option value="linkedin">LinkedIn</option>
          <option value="portfolio">Portfolio</option>
          <option value="other">Other</option>
        </select>
        <input
          type="number"
          min={1}
          value={link.order}
          onChange={(event) => onOrderChange(Number(event.target.value) || 1)}
          placeholder="Order"
          style={inputStyle}
        />
      </div>

      <input value={link.url} onChange={(event) => onUrlChange(event.target.value)} placeholder="https://" style={inputStyle} />

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <button type="button" onClick={onSave} style={secondaryButtonStyle}>
          {link.id ? "Update link" : "Create link"}
        </button>
        <button type="button" onClick={onRemove} style={dangerButtonStyle}>
          Remove
        </button>
        <span style={{ alignSelf: "center", color: "#94a3b8", fontSize: 12 }}>
          {index + 1} / {link.id ? "saved" : "unsaved"}
        </span>
      </div>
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
  border: "1px solid rgba(148, 163, 184, 0.35)",
  borderRadius: 10,
  background: "rgba(30, 41, 59, 0.95)",
  color: "#e2e8f0",
  fontWeight: 600,
  cursor: "pointer",
};

const dangerButtonStyle: React.CSSProperties = {
  ...secondaryButtonStyle,
  borderColor: "rgba(248, 113, 113, 0.45)",
  color: "#fecaca",
};