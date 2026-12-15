import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Separator } from "./separator";

const dashes = (on: string, off: string) => (direction: string) =>
  `data-[orientation=${direction === "to_right" ? "horizontal" : "vertical"}]:bg-[repeating-linear-gradient(${direction},var(--color-border)_0_${on},transparent_${on}_${off})]`;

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

test("solid is unchanged by default", () => {
  const html = renderToStaticMarkup(<Separator />);
  expect(html).toContain('data-variant="solid"');
  expect(classes(html).some((c) => c.includes("gradient"))).toBe(false);
});

test("dashed is 4px on and 3px off, along the line", () => {
  const html = renderToStaticMarkup(<Separator variant="dashed" />);
  const got = classes(html);
  const dashed = dashes("4px", "7px");
  expect(html).toContain('data-variant="dashed"');
  expect(got).toEqual(expect.arrayContaining([dashed("to_right"), dashed("to_bottom")]));
  expect(got).not.toContain("bg-border");
});

test("dotted is 1px on and 3px off, along the line", () => {
  const got = classes(renderToStaticMarkup(<Separator variant="dotted" orientation="vertical" />));
  const dotted = dashes("1px", "4px");
  expect(got).toEqual(expect.arrayContaining([dotted("to_right"), dotted("to_bottom")]));
  expect(got).not.toContain("bg-border");
});

test("a server component can render a dashed separator", () => {
  // A string className must stay a string; a function can't cross to Base UI's client Separator.
  const html = renderToStaticMarkup(<Separator variant="dashed" className="my-2" />);
  expect(classes(html)).toContain("my-2");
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
