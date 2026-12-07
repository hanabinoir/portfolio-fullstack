"use client";

import { useEffect, useState } from "react";

import { AdminIconButton } from "@/components/admin/admin-icon-button";
import { IconCheck, IconPlus, IconTrash } from "@/components/admin/admin-icons";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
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
    <div className="section-stack">
      <AdminPageHeader eyebrow="Identity" title="Profile" />

      <form className="admin-form" onSubmit={handleSubmit}>
        <div className="admin-form-grid">
          <label className="admin-field">
            <span>Display name</span>
            <input
              className="admin-input"
              value={form.display_name}
              onChange={(event) => handleField("display_name", event.target.value)}
            />
          </label>

          <label className="admin-field">
            <span>Profile picture URL</span>
            <input
              className="admin-input"
              value={form.profile_picture_url ?? ""}
              onChange={(event) => handleField("profile_picture_url", event.target.value)}
            />
          </label>
        </div>

        <label className="admin-field">
          <span>Summary</span>
          <textarea
            rows={6}
            value={form.summary}
            onChange={(event) => handleField("summary", event.target.value)}
          />
        </label>

        <div className="section-stack">
          <div className="admin-toolbar">
            <h2 className="admin-toolbar-title">Profile links</h2>
            <AdminIconButton label="Add link" variant="create" onClick={handleAddLink}>
              <IconPlus />
            </AdminIconButton>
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

        <label className="admin-field-inline">
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(event) => handleField("is_active", event.target.checked)}
          />
          <span>Profile is active</span>
        </label>

        {status ? (
          <p role="status" className="admin-status">
            {status}
          </p>
        ) : null}

        <button type="submit" className="admin-button-primary" disabled={isSaving}>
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
      className={`admin-link-row${selected ? " is-selected" : ""}`}
    >
      <div className="admin-form-grid">
        <input
          className="admin-input"
          value={link.label}
          onChange={(event) => onLabelChange(event.target.value)}
          placeholder="Label"
          aria-label="Link label"
        />
        <select
          value={link.link_type}
          onChange={(event) => onTypeChange(event.target.value)}
          aria-label="Link type"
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
          className="admin-input"
          value={link.order}
          onChange={(event) => onOrderChange(Number(event.target.value) || 1)}
          placeholder="Order"
          aria-label="Link order"
        />
      </div>

      <input
        className="admin-input"
        value={link.url}
        onChange={(event) => onUrlChange(event.target.value)}
        placeholder="https://"
        aria-label="Link URL"
      />

      <div className="admin-row-actions">
        <AdminIconButton label="Save link" onClick={onSave}>
          <IconCheck />
        </AdminIconButton>
        <AdminIconButton label="Remove link" variant="danger" onClick={onRemove}>
          <IconTrash />
        </AdminIconButton>
        <span className="admin-link-row-status">
          {index + 1} / {link.id ? "saved" : "unsaved"}
        </span>
      </div>
    </div>
  );
}