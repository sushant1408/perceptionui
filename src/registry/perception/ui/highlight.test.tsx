import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { contrastOver } from "@/brand/contrast";
import { themeColors } from "@/brand/theme-colors";
import { Highlight, highlightRanges } from "./highlight";

const marked = (text: string, query: string | string[], options?: Parameters<typeof highlightRanges>[2]) =>
  highlightRanges(text, query, options)
    .filter((part) => part.match)
    .map((part) => part.text);

test("a term is marked wherever it appears", () => {
  expect(marked("Design tokens for design systems", "design")).toEqual(["Design", "design"]);
  expect(highlightRanges("abc", "b")).toEqual([
    { text: "a", match: false },
    { text: "b", match: true },
    { text: "c", match: false },
  ]);
});

test("case is ignored unless asked", () => {
  expect(marked("Design design", "design", { caseSensitive: true })).toEqual(["design"]);
});

test("accents are ignored by default and marks cover the original characters", () => {
  expect(marked("Café latte", "cafe")).toEqual(["Café"]);
  expect(marked("naïve résumé", "resume")).toEqual(["résumé"]);
  expect(marked("Café", "cafe", { ignoreAccents: false })).toEqual([]);
});

test("regex characters match literally", () => {
  expect(marked("c++ and c", "c++")).toEqual(["c++"]);
  expect(marked("Release (beta) notes", "(beta)")).toEqual(["(beta)"]);
  expect(marked("a.b axb", "a.b")).toEqual(["a.b"]);
});

test("overlapping and touching matches merge into one mark", () => {
  expect(marked("abcd", ["ab", "bc"])).toEqual(["abc"]);
  expect(marked("abcd", ["ab", "cd"])).toEqual(["abcd"]);
});

test("an empty query leaves the text alone", () => {
  for (const query of ["", [""], "   ", []]) {
    expect(highlightRanges("Plain text", query)).toEqual([{ text: "Plain text", match: false }]);
  }
});

test("marks render as mark elements with the tint, and markClassName adds to them", () => {
  const html = renderToStaticMarkup(<Highlight text="Accessible by default" query="accessible" markClassName="font-medium" />);
  expect(html).toMatch(/^<span[^>]*data-slot="highlight"/);
  const mark = html.match(/<mark[^>]*>/)?.[0] ?? "";
  expect(mark).toContain('data-slot="highlight-mark"');
  for (const name of ["rounded-[2px]", "bg-primary/25", "text-foreground", "font-medium"]) expect(mark).toContain(name);
  // A match inside a word ("Pick" in "Picks") must not open a gap in it.
  expect(mark).not.toMatch(/\bp[xls]-/);
  expect(html).toContain(">Accessible</mark> by default");
});

test("the mark text passes AA on the page and on cards in both themes", () => {
  for (const theme of ["dark", "light"] as const) {
    const c = themeColors(theme);
    for (const ground of ["background", "card"]) {
      expect(contrastOver(c.foreground, c.primary, 0.25, c[ground]), `${theme} ${ground}`).toBeGreaterThanOrEqual(4.5);
    }
  }
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/highlight.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});

test("a Korean syllable is matched whole: 가 does not find 강", () => {
  expect(highlightRanges("강남 스타일", "가")).toEqual([{ text: "강남 스타일", match: false }]);
  expect(highlightRanges("강남 스타일", "강남")).toEqual([
    { text: "강남", match: true },
    { text: " 스타일", match: false },
  ]);
});

test("already-decomposed text keeps each accent inside the mark with its letter", () => {
  const decomposed = "Café latte";
  expect(highlightRanges(decomposed, "cafe")).toEqual([
    { text: "Café", match: true },
    { text: " latte", match: false },
  ]);
  expect(highlightRanges(decomposed, "café")).toEqual([
    { text: "Café", match: true },
    { text: " latte", match: false },
  ]);
});

test("with accents significant, cafe does not find a decomposed café, but café does", () => {
  const decomposed = "Café latte";
  expect(highlightRanges(decomposed, "cafe", { ignoreAccents: false })).toEqual([{ text: decomposed, match: false }]);
  expect(highlightRanges(decomposed, "café", { ignoreAccents: false })[0]).toEqual({ text: "Café", match: true });
});

test("a mark never ends inside an emoji built from several characters", () => {
  const family = "\u{1F468}‍\u{1F469}‍\u{1F467}";
  const parts = highlightRanges(`${family} family`, "\u{1F468}");
  expect(parts[0]).toEqual({ text: family, match: true });
});
