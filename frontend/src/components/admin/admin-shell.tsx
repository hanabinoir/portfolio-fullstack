"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { LanguageSwitcher } from "@/components/language-switcher";
import { getAdminSessionStatus, logoutAdmin } from "@/lib/admin-api";
import { AdminLanguageProvider, useAdminLanguage } from "@/lib/use-admin-language";

const navItems = [
  { href: "/admin", label: "OVERVIEW", subtitle: "Dashboard" },
  { href: "/admin/profile", label: "IDENTITY", subtitle: "Profile" },
  { href: "/admin/experiences", label: "MISSION LOG", subtitle: "Experiences" },
  { href: "/admin/skills", label: "LOADOUT", subtitle: "Skills" },
] as const;

function isNavActive(pathname: string, href: string): boolean {
  if (href === "/admin") {
    return pathname === "/admin" || pathname === "/admin/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const session = await getAdminSessionStatus();
        if (!session.authenticated) {
          router.replace("/admin/login");
          return;
        }
      } catch {
        router.replace("/admin/login");
        return;
      }

      setIsReady(true);
    };

    void checkAuth();
  }, [router]);

  if (!isReady) {
    return <div className="admin-loading">Checking access…</div>;
  }

  return (
    <AdminLanguageProvider>
      <AdminShellLayout>{children}</AdminShellLayout>
    </AdminLanguageProvider>
  );
}

function AdminShellLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [language, setLanguage] = useAdminLanguage();

  const activePath = useMemo(() => {
    if (pathname === "/admin" || pathname === "/admin/") return "/admin";
    return pathname;
  }, [pathname]);

  const signOut = async () => {
    try {
      await logoutAdmin();
    } catch {
      // ignore logout errors and redirect to the login screen
    }

    router.replace("/admin/login");
  };

  return (
    <main className="page-shell">
      <div className="portfolio-layout">
        <aside className="sidebar" aria-label="Admin navigation">
          <Link className="brand" href="/admin">
            <span className="brand-mark" aria-hidden="true">
              A//
            </span>
            <span>Portfolio // Admin</span>
          </Link>

          <nav className="nav-list" aria-label="Admin sections">
            {navItems.map((item) => {
              const isActive = isNavActive(activePath, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-item${isActive ? " active" : ""}`}
                  aria-current={isActive ? "page" : undefined}
                >
                  <span className="nav-label">{item.label}</span>
                  <span className="nav-subtitle">{item.subtitle}</span>
                </Link>
              );
            })}
          </nav>

          <div className="admin-sidebar-footer">
            <div className="sidebar-footer">
              <span className="status-dot" aria-hidden="true" />
              <span>Admin terminal</span>
            </div>
            <button type="button" className="admin-logout-button" onClick={() => void signOut()}>
              Log out
            </button>
          </div>
        </aside>

        <div className="content">
          <header className="content-header">
            <div>
              <p className="eyebrow">Content terminal</p>
              <h1 className="page-title">Portfolio admin</h1>
            </div>
            <LanguageSwitcher
              variant="button"
              locale={language}
              onChange={setLanguage}
              ariaLabel="Content language"
            />
          </header>

          <div className="section-stack">{children}</div>

          <footer className="page-footer">
            <span>Manage profile, experiences, and skills.</span>
            <span className="footer-code">SYS // ADMIN</span>
          </footer>
        </div>
      </div>
    </main>
  );
}