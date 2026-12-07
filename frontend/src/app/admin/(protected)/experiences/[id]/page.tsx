"use client";

import { useParams } from "next/navigation";

import { ExperienceEditor } from "@/components/admin/experience-editor";

export default function AdminExperienceEditPage() {
  const params = useParams<{ id: string }>();

  return (
    <div style={{ display: "grid", gap: 24 }}>
      <header>
        <p style={{ margin: 0, color: "#93c5fd", fontSize: 12, textTransform: "uppercase", letterSpacing: 1.5 }}>
          Edit experience
        </p>
        <h1 style={{ margin: "8px 0 0", fontSize: 32 }}>Edit experience</h1>
      </header>

      <ExperienceEditor mode="edit" experienceId={params.id} />
    </div>
  );
}