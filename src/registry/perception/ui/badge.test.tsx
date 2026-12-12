import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Badge } from "./badge";

const classes = (html: string) => (html.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

test("each variant", () => {
  const expected: Record<string, string[]> = {
    default: ["bg-primary", "text-primary-foreground"],
    secondary: ["bg-secondary", "text-secondary-foreground"],
    destructive: ["bg-destructive/15", "text-destructive"],
    outline: ["border", "border-input", "text-foreground"],
  };
  for (const [variant, list] of Object.entries(expected)) {
    const html = renderToStaticMarkup(<Badge variant={variant as never}>Beta</Badge>);
    expect(html, variant).toContain(`data-variant="${variant}"`);
    expect(classes(html), variant).toEqual(expect.arrayContaining(["h-5", "rounded-md", "px-2", "text-xs", ...list]));
  }
});

test("a className wins", () => {
  const got = classes(renderToStaticMarkup(<Badge className="rounded-full px-3">New</Badge>));
  expect(got).toEqual(expect.arrayContaining(["rounded-full", "px-3"]));
  expect(got).not.toContain("rounded-md");
});

test("renders as a link when asked", () => {
  const html = renderToStaticMarkup(<Badge render={<a href="https://example.com/changelog" />}>Changelog</Badge>);
  expect(html.startsWith("<a")).toBe(true);
  expect(html).toContain('data-slot="badge"');
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/badge.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
