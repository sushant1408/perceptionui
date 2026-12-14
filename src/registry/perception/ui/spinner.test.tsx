import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Spinner } from "./spinner";

const classes = (html: string) => (html.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

test("announces itself and stops spinning with reduced motion", () => {
  const html = renderToStaticMarkup(<Spinner />);
  expect(html).toContain('role="status"');
  expect(html).toContain('aria-label="Loading"');
  expect(html).toContain('data-slot="spinner"');
  expect(classes(html)).toEqual(expect.arrayContaining(["size-4", "animate-spin", "motion-reduce:animate-none"]));
});

test("a className size wins", () => {
  const got = classes(renderToStaticMarkup(<Spinner className="size-6" />));
  expect(got).toContain("size-6");
  expect(got).not.toContain("size-4");
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/spinner.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
