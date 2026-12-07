import { describe, expect, it } from "vitest";

import {
  applyBulletListPrefix,
  applyHeadingPrefix,
  applyOrderedListPrefix,
  wrapMarkdown,
} from "@/lib/markdown-insert";

describe("wrapMarkdown", () => {
  it("wraps a non-empty selection with bold markers", () => {
    const result = wrapMarkdown(
      { value: "hello world", selectionStart: 6, selectionEnd: 11 },
      "**",
    );
    expect(result.nextValue).toBe("hello **world**");
    expect(result.selectionStart).toBe(8);
    expect(result.selectionEnd).toBe(13);
  });

  it("inserts empty bold markers and places caret inside when nothing is selected", () => {
    const result = wrapMarkdown(
      { value: "hello", selectionStart: 5, selectionEnd: 5 },
      "**",
    );
    expect(result.nextValue).toBe("hello****");
    expect(result.selectionStart).toBe(7);
    expect(result.selectionEnd).toBe(7);
  });
});

describe("applyHeadingPrefix", () => {
  it("prefixes the current line with h2 markers", () => {
    const result = applyHeadingPrefix(
      { value: "Title\nBody", selectionStart: 2, selectionEnd: 2 },
      2,
    );
    expect(result.nextValue).toBe("## Title\nBody");
  });

  it("toggles off the same heading level", () => {
    const result = applyHeadingPrefix(
      { value: "## Title", selectionStart: 0, selectionEnd: 8 },
      2,
    );
    expect(result.nextValue).toBe("Title");
  });

  it("applies heading to each line in a multi-line selection", () => {
    const result = applyHeadingPrefix(
      { value: "One\nTwo", selectionStart: 0, selectionEnd: 7 },
      3,
    );
    expect(result.nextValue).toBe("### One\n### Two");
  });
});

describe("applyBulletListPrefix", () => {
  it("prefixes lines with bullets", () => {
    const result = applyBulletListPrefix({
      value: "Alpha\nBeta",
      selectionStart: 0,
      selectionEnd: 10,
    });
    expect(result.nextValue).toBe("- Alpha\n- Beta");
  });

  it("removes bullets when all selected lines are bulleted", () => {
    const result = applyBulletListPrefix({
      value: "- Alpha\n- Beta",
      selectionStart: 0,
      selectionEnd: 14,
    });
    expect(result.nextValue).toBe("Alpha\nBeta");
  });
});

describe("applyOrderedListPrefix", () => {
  it("numbers consecutive non-empty lines", () => {
    const result = applyOrderedListPrefix({
      value: "First\nSecond",
      selectionStart: 0,
      selectionEnd: 12,
    });
    expect(result.nextValue).toBe("1. First\n2. Second");
  });

  it("strips numbering when every selected line is already ordered", () => {
    const result = applyOrderedListPrefix({
      value: "1. First\n2. Second",
      selectionStart: 0,
      selectionEnd: 18,
    });
    expect(result.nextValue).toBe("First\nSecond");
  });
});