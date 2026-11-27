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

    expect(screen.getByRole("heading", { name: "Profile" })).toBeTruthy();
    expect(
      screen.getByRole("link", { name: /PROFILE/ }).getAttribute("aria-current"),
    ).toBe("location");
  });

  it("uses route-based locale links on the experiences page", async () => {
    const { usePathname } = await import("next/navigation");
    vi.mocked(usePathname).mockReturnValue("/experiences");

    render(
      <PortfolioShell locale="zh-Hant-TW">
        <p>Section</p>
      </PortfolioShell>,
    );

    expect(
      screen.getByRole("link", { name: /EXPERIENCES/ }).textContent,
    ).toContain("工作經歷");
    expect(screen.getByRole("link", { name: "日本語" }).getAttribute("href")).toBe(
      "/experiences?lang=ja",
    );
  });
});