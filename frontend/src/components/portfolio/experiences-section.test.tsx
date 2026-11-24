import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ExperiencesSection } from "@/components/portfolio/experiences-section";

describe("ExperiencesSection", () => {
  it("renders experience details as Markdown", () => {
    render(
      <ExperiencesSection
        locale="en"
        failed={false}
        experiences={[
          {
            id: "experience-1",
            slug: "platform-engineer",
            role: "Engineer",
            title: "Platform Engineer",
            overview: "**Built** a reliable platform.",
            responsibilities: "- Improved deployments\n- Added observability",
            contributions: "",
            start_date: "2024-01-01",
            end_date: null,
            employer: "Example",
            client: null,
            urls: [],
            skills: [],
            content_language: "en",
          },
        ]}
      />,
    );

    expect(screen.getByText("Built").tagName).toBe("STRONG");
    expect(screen.getByText("Improved deployments").tagName).toBe("LI");
    expect(screen.getByText("Added observability").tagName).toBe("LI");
  });

  it("renders single newlines in experience Markdown as line breaks", () => {
    const { container } = render(
      <ExperiencesSection
        locale="en"
        failed={false}
        experiences={[
          {
            id: "experience-1",
            slug: "platform-engineer",
            role: "Engineer",
            title: "Platform Engineer",
            overview: "First line\nSecond line",
            responsibilities: "",
            contributions: "",
            start_date: "2024-01-01",
            end_date: null,
            employer: "Example",
            client: null,
            urls: [],
            skills: [],
            content_language: "en",
          },
        ]}
      />,
    );

    expect(container.querySelector(".experience-markdown br")).not.toBeNull();
  });

  it("shows translated empty state", () => {
    render(<ExperiencesSection locale="zh-Hant-TW" experiences={[]} failed={false} />);

    expect(screen.getByText("尚未新增工作經歷。")).toBeTruthy();
  });
});