import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Separator } from "./separator";

const classes = (html: string) => (html.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

test("a separator is a 1px border-colored line in either orientation", () => {
  const got = classes(renderToStaticMarkup(<Separator />));
  expect(got).toEqual(
    expect.arrayContaining([
      "shrink-0",
      "bg-border",
      "data-[orientation=horizontal]:h-px",
      "data-[orientation=horizontal]:w-full",
      "data-[orientation=vertical]:w-px",
      "data-[orientation=vertical]:self-stretch",
    ]),
  );
});

test("it is a separator to assistive tech, with its orientation", () => {
  const html = renderToStaticMarkup(<Separator orientation="vertical" />);
  expect(html).toContain('role="separator"');
  expect(html).toContain('aria-orientation="vertical"');
  expect(html).toContain('data-slot="separator"');
});

test("a className wins", () => {
  const got = classes(renderToStaticMarkup(<Separator className="bg-foreground/20" />));
  expect(got).toContain("bg-foreground/20");
  expect(got).not.toContain("bg-border");
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/separator.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
