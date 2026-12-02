import { describe, expect, it } from "vitest";

import { profileLinkIconSrc, sortedProfileLinks } from "@/components/portfolio/profile-links";

describe("profile-links", () => {
  it("sorts links by order", () => {
    expect(
      sortedProfileLinks([
        { link_type: "github", label: "GitHub", url: "https://github.com", order: 2 },
        { link_type: "linkedin", label: "LinkedIn", url: "https://linkedin.com", order: 1 },
      ]),
    ).toEqual([
      { link_type: "linkedin", label: "LinkedIn", url: "https://linkedin.com", order: 1 },
      { link_type: "github", label: "GitHub", url: "https://github.com", order: 2 },
    ]);
  });

  it("returns known social icons", () => {
    expect(profileLinkIconSrc("github")).toBe("/images/github.png");
    expect(profileLinkIconSrc("linkedin")).toBe("/images/linkedin.png");
    expect(profileLinkIconSrc("website")).toBeNull();
  });
});