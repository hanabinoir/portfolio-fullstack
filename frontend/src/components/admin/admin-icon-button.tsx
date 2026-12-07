import Link from "next/link";
import type { ReactNode } from "react";

type AdminIconButtonVariant = "default" | "create" | "danger";

function variantClass(variant: AdminIconButtonVariant): string {
  if (variant === "create") return "admin-icon-button admin-icon-button--create";
  if (variant === "danger") return "admin-icon-button admin-icon-button--danger";
  return "admin-icon-button";
}

export function AdminIconButton({
  label,
  variant = "default",
  href,
  onClick,
  type = "button",
  children,
}: {
  label: string;
  variant?: AdminIconButtonVariant;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  children: ReactNode;
}) {
  const className = variantClass(variant);

  if (href) {
    return (
      <Link href={href} className={className} aria-label={label} title={label}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={className}
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      {children}
    </button>
  );
}