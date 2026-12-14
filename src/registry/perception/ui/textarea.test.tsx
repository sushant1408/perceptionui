import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { FIELD_LOOK } from "../../field-look";
import { Textarea } from "./textarea";

const classes = (html: string) => (html.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

test("Textarea carries the field look and grows with its content", () => {
  const html = renderToStaticMarkup(<Textarea />);
  expect(html).toMatch(/^<textarea/);
  expect(html).toContain('data-slot="textarea"');
  const got = classes(html);
  for (const name of [
    ...FIELD_LOOK,
    "focus-visible:outline-1",
    "focus-visible:-outline-offset-1",
    "focus-visible:outline-ring",
    "field-sizing-content",
    "min-h-16",
    "max-h-60",
    "resize-none",
    "w-full",
    "px-2.5",
    "py-1.5",
  ])
    expect(got, name).toContain(name);
});

test("a className height replaces the minimum", () => {
  const got = classes(renderToStaticMarkup(<Textarea className="min-h-32" />));
  expect(got).toContain("min-h-32");
  expect(got).not.toContain("min-h-16");
});

test("no site-only tokens", () => {
  const source = readFileSync("src/registry/perception/ui/textarea.tsx", "utf8");
  expect(source).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b|logo-/);
});

test("hover never hides the red border of an invalid textarea", () => {
  const got = classes(renderToStaticMarkup(<Textarea aria-invalid />));
  expect(got).toContain("enabled:not-aria-invalid:not-data-invalid:hover:border-foreground/25");
  expect(got).not.toContain("enabled:hover:border-foreground/25");
});
