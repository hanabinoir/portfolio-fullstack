"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LanguageCode } from "@/types/api";
import {
  localeNames,
  localeTags,
  messages,
  sectionIds,
} from "@/lib/i18n";

type SectionId = (typeof sectionIds)[number];

const sectionPaths: Record<SectionId, string> = {
  profile: "/",
  experiences: "/experiences",
  skills: "/skills",
};

function pathnameToSection(pathname: string): SectionId {
  if (pathname === "/experiences") return "experiences";
  if (pathname === "/skills") return "skills";
  return "profile";
}

function hrefWithLang(path: string, lang: LanguageCode): string {
  if (lang === "en") return path;
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}lang=${lang}`;
}

interface PortfolioShellProps {
  locale: LanguageCode;
  children: ReactNode;
}

export function PortfolioShell({ locale, children }: PortfolioShellProps) {
  const pathname = usePathname();
  const activeSection = pathnameToSection(pathname);
  const text = messages[locale];

  useEffect(() => {
    document.documentElement.lang = localeTags[locale];
  }, [locale]);

  const navItems = sectionIds.map((id) => ({
    id,
    href: hrefWithLang(sectionPaths[id], locale),
    ...text.sections[id],
  }));

  return (
    <main className="page-shell">
      <div className="portfolio-layout">
        <aside className="sidebar" aria-label={text.navigation}>
          <Link className="brand" href={hrefWithLang("/", locale)}>
            <span className="brand-mark" aria-hidden="true">
              P//
            </span>
            <span>{text.brand}</span>
          </Link>
          <nav className="nav-list" aria-label={text.sectionsLabel}>
            {navItems.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className={`nav-item${activeSection === item.id ? " active" : ""}`}
                aria-current={
                  activeSection === item.id ? "location" : undefined
                }
              >
                <span className="nav-label">{item.label}</span>
                <span className="nav-subtitle">{item.subtitle}</span>
              </Link>
            ))}
          </nav>
          <div className="sidebar-footer">
            <span className="status-dot" aria-hidden="true" />
            <span>{text.publicPortfolio}</span>
          </div>
        </aside>

        <div className="content">
          <header className="content-header">
            <div>
              <p className="eyebrow">{text.eyebrow}</p>
              <h1 className="page-title">{text.title}</h1>
            </div>
            <nav className="lang-switcher" aria-label={text.languageLabel}>
              {(Object.keys(localeNames) as LanguageCode[]).map((code) => (
                <Link
                  key={code}
                  href={code === "en" ? pathname : `${pathname}?lang=${code}`}
                  aria-current={locale === code ? "true" : undefined}
                  aria-label={localeNames[code]}
                >
                  {text.languageShortNames[code]}
                </Link>
              ))}
            </nav>
          </header>

          <div className="section-stack">{children}</div>
          <footer className="page-footer">
            <span>{text.footer}</span>
            <span className="footer-code">SYS // PORTFOLIO</span>
          </footer>
        </div>
      </div>
    </main>
  );
}