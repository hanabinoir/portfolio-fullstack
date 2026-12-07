export type TextSelection = {
  value: string;
  selectionStart: number;
  selectionEnd: number;
};

export type TextEditResult = {
  nextValue: string;
  selectionStart: number;
  selectionEnd: number;
};

export function wrapMarkdown(
  input: TextSelection,
  wrapper: string,
): TextEditResult {
  const { value, selectionStart, selectionEnd } = input;
  const selected = value.slice(selectionStart, selectionEnd);

  if (selected.length > 0) {
    const before = value.slice(0, selectionStart);
    const after = value.slice(selectionEnd);
    const wrapped = `${wrapper}${selected}${wrapper}`;
    return {
      nextValue: `${before}${wrapped}${after}`,
      selectionStart: selectionStart + wrapper.length,
      selectionEnd: selectionEnd + wrapper.length,
    };
  }

  const before = value.slice(0, selectionStart);
  const after = value.slice(selectionEnd);
  const inserted = `${wrapper}${wrapper}`;
  const caret = selectionStart + wrapper.length;
  return {
    nextValue: `${before}${inserted}${after}`,
    selectionStart: caret,
    selectionEnd: caret,
  };
}

const HEADING_PREFIX_RE = /^(#{1,6})\s+/;

function lineRangeForSelection(value: string, selectionStart: number, selectionEnd: number) {
  const start = value.lastIndexOf("\n", selectionStart - 1) + 1;
  const endIdx = value.indexOf("\n", selectionEnd);
  const end = endIdx === -1 ? value.length : endIdx;
  return { start, end, block: value.slice(start, end) };
}

function toggleHeadingLine(line: string, level: 1 | 2 | 3): string {
  const prefix = "#".repeat(level) + " ";
  const match = line.match(HEADING_PREFIX_RE);
  if (match && match[1].length === level) {
    return line.replace(HEADING_PREFIX_RE, "");
  }
  const stripped = match ? line.replace(HEADING_PREFIX_RE, "") : line;
  return `${prefix}${stripped}`;
}

export function applyHeadingPrefix(
  input: TextSelection,
  level: 1 | 2 | 3,
): TextEditResult {
  const { value, selectionStart, selectionEnd } = input;
  const { start, end, block } = lineRangeForSelection(value, selectionStart, selectionEnd);
  const lines = block.split("\n");
  const nextLines = lines.map((line) => toggleHeadingLine(line, level));
  const nextBlock = nextLines.join("\n");
  const before = value.slice(0, start);
  const after = value.slice(end);
  return {
    nextValue: `${before}${nextBlock}${after}`,
    selectionStart: start,
    selectionEnd: start + nextBlock.length,
  };
}

const BULLET_RE = /^-\s+/;
const ORDERED_RE = /^\d+\.\s+/;

function toggleBulletLine(line: string): string {
  if (BULLET_RE.test(line)) {
    return line.replace(BULLET_RE, "");
  }
  const stripped = line.replace(ORDERED_RE, "");
  return `- ${stripped}`;
}

export function applyBulletListPrefix(input: TextSelection): TextEditResult {
  const { value, selectionStart, selectionEnd } = input;
  const { start, end, block } = lineRangeForSelection(value, selectionStart, selectionEnd);
  const lines = block.split("\n");
  const nextBlock = lines.map((line) => toggleBulletLine(line)).join("\n");
  const before = value.slice(0, start);
  const after = value.slice(end);
  return {
    nextValue: `${before}${nextBlock}${after}`,
    selectionStart: start,
    selectionEnd: start + nextBlock.length,
  };
}

function applyOrderedToLines(lines: string[]): string[] {
  const allOrdered =
    lines.length > 0 && lines.every((line) => ORDERED_RE.test(line) || line.trim() === "");
  if (allOrdered && lines.some((line) => ORDERED_RE.test(line))) {
    return lines.map((line) =>
      ORDERED_RE.test(line) ? line.replace(ORDERED_RE, "") : line,
    );
  }
  let n = 1;
  return lines.map((line) => {
    if (line.trim() === "") return line;
    const stripped = line.replace(BULLET_RE, "").replace(ORDERED_RE, "");
    const next = `${n}. ${stripped}`;
    n += 1;
    return next;
  });
}

export function applyOrderedListPrefix(input: TextSelection): TextEditResult {
  const { value, selectionStart, selectionEnd } = input;
  const { start, end, block } = lineRangeForSelection(value, selectionStart, selectionEnd);
  const lines = block.split("\n");
  const nextBlock = applyOrderedToLines(lines).join("\n");
  const before = value.slice(0, start);
  const after = value.slice(end);
  return {
    nextValue: `${before}${nextBlock}${after}`,
    selectionStart: start,
    selectionEnd: start + nextBlock.length,
  };
}