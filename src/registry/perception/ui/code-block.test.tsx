import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { CodeBlock, parseLineRanges } from "./code-block";

const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&quot;/g, '"');
const tagOf = (html: string, slot: string) => html.match(new RegExp(`<[a-z]+[^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? "";
const classes = (html: string, slot: string) => decode(tagOf(html, slot).match(/class="([^"]*)"/)?.[1] ?? "").split(" ");
const lines = (html: string) => [...html.matchAll(/<span[^>]*data-slot="code-block-line"[^>]*>/g)].map((m) => m[0]);

const source = 'import { Button } from "./button";\n\nexport function Save() {\n  return <Button>Save</Button>;\n}\n';

test("line ranges expand inclusively and ignore bad entries", () => {
  expect([...parseLineRanges([3, "6-8"])]).toEqual([3, 6, 7, 8]);
  expect([...parseLineRanges(["2", "x", "5-3", 0, -1, "4-", 1.5])]).toEqual([2]);
});

test("plain lines render before highlighting, one per source line", () => {
  const html = renderToStaticMarkup(<CodeBlock code={source} />);
  // The trailing newline ends the last line; it doesn't add an empty one.
  expect(lines(html)).toHaveLength(5);
  expect(decode(html)).toContain('import { Button } from "./button";');
  expect(html).toMatch(/^<figure[^>]*data-slot="code-block"/);
  expect(classes(html, "code-block-pre")).toContain("overflow-x-auto");
});

test("line numbers are hidden from screen readers and from copying", () => {
  const html = renderToStaticMarkup(<CodeBlock code={source} lineNumbers />);
  const numbers = [...html.matchAll(/<span[^>]*data-slot="code-block-line-number"[^>]*>(\d+)<\/span>/g)];
  expect(numbers.map((m) => m[1])).toEqual(["1", "2", "3", "4", "5"]);
  for (const [tag] of numbers) {
    expect(tag).toContain('aria-hidden="true"');
    expect(tag).toContain("select-none");
  }
  expect(renderToStaticMarkup(<CodeBlock code={source} />)).not.toContain("code-block-line-number");
});

test("highlighted lines are marked", () => {
  const marked = lines(renderToStaticMarkup(<CodeBlock code={source} highlightLines={[1, "3-4"]} />)).map((line) =>
    /\sdata-highlighted=""/.test(line),
  );
  expect(marked).toEqual([true, false, true, true, false]);
});

test("wrap wraps instead of scrolling", () => {
  const pre = classes(renderToStaticMarkup(<CodeBlock code={source} wrap />), "code-block-pre");
  expect(pre).toEqual(expect.arrayContaining(["whitespace-pre-wrap", "break-words"]));
  expect(pre).not.toContain("overflow-x-auto");
});

test("the filename sits in the header", () => {
  const html = renderToStaticMarkup(<CodeBlock code={source} filename="button.tsx" />);
  expect(html).toMatch(/<figcaption[^>]*data-slot="code-block-header"[^>]*>.*button\.tsx.*<\/figcaption>/);
  expect(html).toMatch(/<figcaption.*aria-label="Copy code".*<\/figcaption>/);
  expect(renderToStaticMarkup(<CodeBlock code={source} copy={false} />)).not.toContain("Copy code");
});

test("keyboard focus on a scrolling block rings the whole card", () => {
  const html = renderToStaticMarkup(<CodeBlock code={source} />);
  expect(tagOf(html, "code-block-pre")).toContain('tabindex="0"');
  const focused = "has-[[data-slot=code-block-pre]:focus-visible]";
  expect(classes(html, "code-block")).toEqual(
    expect.arrayContaining([`${focused}:outline-ring`, `${focused}:ring-2`, `${focused}:ring-ring/20`]),
  );
  // A wrapped block never scrolls sideways, so it isn't a tab stop.
  expect(tagOf(renderToStaticMarkup(<CodeBlock code={source} wrap />), "code-block-pre")).not.toContain("tabindex");
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/code-block.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});

test("the floating copy button never covers code, since lines stop short of it", () => {
  expect(classes(renderToStaticMarkup(<CodeBlock code={source} wrap />), "code-block-pre")).toContain("pe-9");
  // With a header the button sits there, and without copy there's no button at all.
  expect(classes(renderToStaticMarkup(<CodeBlock code={source} wrap filename="a.tsx" />), "code-block-pre")).not.toContain("pe-9");
  expect(classes(renderToStaticMarkup(<CodeBlock code={source} wrap copy={false} />), "code-block-pre")).not.toContain("pe-9");
});
