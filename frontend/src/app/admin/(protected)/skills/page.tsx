"use client";

import { useEffect, useState } from "react";

import { AdminIconButton } from "@/components/admin/admin-icon-button";
import { IconPencil, IconTrash } from "@/components/admin/admin-icons";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import {
  createAdminSkill,
  deleteAdminSkill,
  listAdminSkills,
  updateAdminSkill,
} from "@/lib/admin-api";
import type { AdminSkillFormData, SkillResponse } from "@/types/api";

const emptySkill: AdminSkillFormData = {
  name: "",
  slug: "",
  category: "language",
  domain: "frontend",
  proficiency_level: "intermediate",
  experience_source: "professional",
  display_name: "",
  description: "",
  duration_months: 0,
  is_featured: false,
  order: 1,
};

export default function AdminSkillsPage() {
  const [items, setItems] = useState<SkillResponse[]>([]);
  const [form, setForm] = useState<AdminSkillFormData>(emptySkill);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("");

  useEffect(() => {
    const load = async () => {
      const next = await listAdminSkills();
      setItems(next);
    };

    void load();
  }, []);

  const handleField = (key: keyof AdminSkillFormData, value: string | boolean | number) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSelect = (item: SkillResponse) => {
    setSelectedId(item.id);
    setForm({
      name: item.name,
      slug: item.slug,
      category: item.category,
      domain: item.domain ?? emptySkill.domain,
      proficiency_level: item.proficiency_level ?? emptySkill.proficiency_level,
      experience_source: item.experience_source ?? emptySkill.experience_source,
      display_name: item.display_name,
      description: item.description,
      duration_months: item.duration_months ?? 0,
      is_featured: item.is_featured,
      order: item.order,
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      if (selectedId) {
        const updated = await updateAdminSkill(selectedId, form);
        setItems((current) => current.map((item) => (item.id === selectedId ? updated : item)));
        setStatus("Skill updated.");
      } else {
        const created = await createAdminSkill(form);
        setItems((current) => [created, ...current]);
        setStatus("Skill created.");
      }

      setSelectedId(null);
      setForm(emptySkill);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to save skill.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAdminSkill(id);
      setItems((current) => current.filter((item) => item.id !== id));
      setStatus("Skill deleted.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to delete skill.");
    }
  };

  return (
    <div className="section-stack">
      <AdminPageHeader eyebrow="Loadout" title="Skills" />

      <div className="section-stack">
        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="admin-form-grid">
            <label className="admin-field">
              <span>Name</span>
              <input
                className="admin-input"
                value={form.name}
                onChange={(event) => handleField("name", event.target.value)}
              />
            </label>
            <label className="admin-field">
              <span>Display name</span>
              <input
                className="admin-input"
                value={form.display_name}
                onChange={(event) => handleField("display_name", event.target.value)}
              />
            </label>
          </div>

          <div className="admin-form-grid">
            <label className="admin-field">
              <span>Slug</span>
              <input
                className="admin-input"
                value={form.slug}
                onChange={(event) => handleField("slug", event.target.value)}
              />
            </label>
            <label className="admin-field">
              <span>Category</span>
              <select
                value={form.category}
                onChange={(event) => handleField("category", event.target.value)}
              >
                <option value="language">Language</option>
                <option value="framework">Framework</option>
                <option value="tool">Tool</option>
                <option value="os">Operating system</option>
                <option value="cloud">Cloud</option>
                <option value="database">Database</option>
                <option value="other">Other</option>
              </select>
            </label>
            <label className="admin-field">
              <span>Domain</span>
              <select
                value={form.domain}
                onChange={(event) => handleField("domain", event.target.value)}
              >
                <option value="ios">iOS</option>
                <option value="android">Android</option>
                <option value="frontend">Frontend</option>
                <option value="backend">Backend</option>
                <option value="cross_platform">Cross-platform</option>
              </select>
            </label>
          </div>

          <div className="admin-form-grid">
            <label className="admin-field">
              <span>Proficiency</span>
              <select
                value={form.proficiency_level}
                onChange={(event) => handleField("proficiency_level", event.target.value)}
              >
                <option value="beginner">Beginner / Learning</option>
                <option value="intermediate">Intermediate</option>
                <option value="expert">Expert</option>
              </select>
            </label>
            <label className="admin-field">
              <span>Experience source</span>
              <select
                value={form.experience_source}
                onChange={(event) => handleField("experience_source", event.target.value)}
              >
                <option value="professional">Professional</option>
                <option value="non_professional">Non-professional</option>
              </select>
            </label>
          </div>

          <label className="admin-field">
            <span>Description</span>
            <textarea
              rows={4}
              value={form.description}
              onChange={(event) => handleField("description", event.target.value)}
            />
          </label>

          <div className="admin-form-grid">
            <label className="admin-field">
              <span>Duration months</span>
              <input
                type="number"
                className="admin-input"
                value={form.duration_months ?? 0}
                onChange={(event) => handleField("duration_months", Number(event.target.value) || 0)}
              />
            </label>
            <label className="admin-field">
              <span>Order</span>
              <input
                type="number"
                className="admin-input"
                value={form.order}
                onChange={(event) => handleField("order", Number(event.target.value) || 1)}
              />
            </label>
          </div>

          <label className="admin-field-inline">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(event) => handleField("is_featured", event.target.checked)}
            />
            <span>Featured</span>
          </label>

          {status ? (
            <p role="status" className="admin-status">
              {status}
            </p>
          ) : null}

          <button type="submit" className="admin-button-primary">
            {selectedId ? "Update skill" : "Create skill"}
          </button>
        </form>

        <div className="admin-list">
          {items.length === 0 ? (
            <div className="section-card empty-state">No skills available.</div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="admin-list-row">
                <div>
                  <div className="admin-list-row-title">{item.display_name || item.name}</div>
                  <div className="admin-list-row-meta">{item.category}</div>
                </div>
                <div className="admin-row-actions">
                  <AdminIconButton label="Edit" onClick={() => handleSelect(item)}>
                    <IconPencil />
                  </AdminIconButton>
                  <AdminIconButton
                    label="Delete"
                    variant="danger"
                    onClick={() => void handleDelete(item.id)}
                  >
                    <IconTrash />
                  </AdminIconButton>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}