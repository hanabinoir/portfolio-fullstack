import { ExperienceEditor } from "@/components/admin/experience-editor";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default function AdminExperienceCreatePage() {
  return (
    <div className="section-stack">
      <AdminPageHeader eyebrow="Mission log" title="Create experience" />
      <ExperienceEditor mode="create" />
    </div>
  );
}