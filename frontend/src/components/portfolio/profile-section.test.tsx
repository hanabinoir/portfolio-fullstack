import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProfileSection } from "@/components/portfolio/profile-section";

describe("ProfileSection", () => {
  it("shows an explicit error when the profile cannot be loaded", () => {
    render(<ProfileSection locale="ko" profile={null} skills={[]} failed />);

    expect(screen.getByRole("alert").textContent).toContain(
      "이 섹션을 불러올 수 없습니다.",
    );
  });
});