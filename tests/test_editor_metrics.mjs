import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../web/src/${path}`, import.meta.url), "utf8");

test("Khung mã chỉ dùng số nguyên px để số dòng thẳng hàng với dòng mã", () => {
  const tokens = [...read("design/tokens.css").matchAll(/--code-(size|line|pad):\s*([^;]+);/g)];
  assert.ok(tokens.length >= 3);
  for (const [, name, value] of tokens) assert.match(value, /^\d+px$/, `--code-${name}: ${value}`);

  const theme = read("features/practice/CodeEditor.tsx").match(/EditorView\.theme\(([\s\S]*?)\{ dark: true \}/)[1];
  assert.match(theme, /fontSize: "var\(--code-size\)"/);
  assert.match(theme, /lineHeight: "var\(--code-line\)"/);
  assert.match(theme, /padding: "var\(--code-pad\) 0"/);
  assert.doesNotMatch(theme, /\d(rem|em|vw)\b/);
});

test("Con trỏ không nhấp nháy, kể cả khi hệ điều hành bật giảm chuyển động", () => {
  assert.match(read("features/practice/CodeEditor.tsx"), /drawSelection\(\{ cursorBlinkRate: 0 \}\)/);
  const reduced = read("design/base.css").match(/prefers-reduced-motion: reduce\) \{([\s\S]*)\}/)[1];
  assert.match(reduced, /animation: none !important/);
  assert.doesNotMatch(reduced, /animation-duration/);
});
