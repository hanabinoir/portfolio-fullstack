import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/admin-page-header";

const cards = [
  {
    href: "/admin/profile",
    label: "Identity",
    title: "Profile",
    summary: "Manage the public profile and contact links.",
  },
  {
    href: "/admin/experiences",
    label: "Mission log",
    title: "Experiences",
    summary: "Create, edit, and remove work history entries.",
  },
  {
    href: "/admin/skills",
    label: "Loadout",
    title: "Skills",
    summary: "Update skill categories and featured expertise.",
  },
] as const;

export default function AdminDashboardPage() {
  return (
    <div className="section-stack">
      <AdminPageHeader eyebrow="Overview" title="Dashboard" />

      <div className="admin-dashboard-grid">
        {cards.map((card) => (
          <Link key={card.href} href={card.href} className="admin-dashboard-card">
            <span className="label">{card.label}</span>
            <h2>{card.title}</h2>
            <p>{card.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}