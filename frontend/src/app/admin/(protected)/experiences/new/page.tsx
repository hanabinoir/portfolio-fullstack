"use client";

import { ExperienceEditor } from "@/components/admin/experience-editor";

export default function AdminExperienceCreatePage() {
  return (
    <div style={{ display: "grid", gap: 24 }}>
      <header>
        <p style={{ margin: 0, color: "#93c5fd", fontSize: 12, textTransform: "uppercase", letterSpacing: 1.5 }}>
          New experience
        </p>
        <h1 style={{ margin: "8px 0 0", fontSize: 32 }}>Create experience</h1>
      </header>

      <ExperienceEditor mode="create" />
    </div>
  );
}