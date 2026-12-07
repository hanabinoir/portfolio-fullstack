import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { PortfolioShell } from "@/components/portfolio/portfolio-shell";
import { ProfileSection } from "@/components/portfolio/profile-section";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(() => "/"),
}));

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("PortfolioShell", () => {
  it("marks profile navigation active on the home route", () => {
    render(
      <PortfolioShell locale="en">
        <ProfileSection locale="en" profile={null} skills={[]} failed={false} />
      </PortfolioShell>,
    );

    expect(screen.getByRole("heading", { name: "Identity" })).toBeTruthy();
    expect(
      screen.getByRole("link", { name: /IDENTITY/ }).getAttribute("aria-current"),
    ).toBe("location");
  });

  it("uses route-based locale links on the experiences page", async () => {
    const { usePathname } = await import("next/navigation");
    vi.mocked(usePathname).mockReturnValue("/experiences");

    render(
      <PortfolioShell locale="zh-TW">
        <p>Section</p>
      </PortfolioShell>,
    );

    expect(
      screen.getByRole("link", { name: /MISSION LOG/ }).textContent,
    ).toContain("Mission log");
    expect(screen.getByRole("link", { name: "日本語" }).getAttribute("href")).toBe(
      "/experiences?lang=ja",
    );
  });
});