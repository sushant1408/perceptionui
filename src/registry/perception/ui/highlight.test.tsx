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
