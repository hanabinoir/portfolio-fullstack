"use client";

import { useParams } from "next/navigation";

import { ExperienceEditor } from "@/components/admin/experience-editor";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default function AdminExperienceEditPage() {
  const params = useParams<{ id: string }>();

  return (
    <div className="section-stack">
      <AdminPageHeader eyebrow="Mission log" title="Edit experience" />
      <ExperienceEditor mode="edit" experienceId={params.id} />
    </div>
  );
}