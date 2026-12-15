import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Skeleton } from "./skeleton";

const classes = (html: string) => (html.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

test("a skeleton is a muted block that pulses only when motion is allowed", () => {
  const got = classes(renderToStaticMarkup(<Skeleton />));
  expect(got).toEqual(expect.arrayContaining(["rounded-md", "bg-muted", "motion-safe:animate-pulse"]));
  expect(got).not.toContain("animate-pulse");
});

test("a skeleton is hidden from screen readers", () => {
  const html = renderToStaticMarkup(<Skeleton />);
  expect(html).toContain('aria-hidden="true"');
  expect(html).toContain('data-slot="skeleton"');
});

test("a className size and shape win", () => {
  const got = classes(renderToStaticMarkup(<Skeleton className="size-10 rounded-full" />));
  expect(got).toEqual(expect.arrayContaining(["size-10", "rounded-full"]));
  expect(got).not.toContain("rounded-md");
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/skeleton.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
