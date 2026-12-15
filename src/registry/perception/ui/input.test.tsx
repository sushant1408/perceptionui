import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Input } from "./input";
import { FIELD_LOOK } from "../../field-look";
import { InputGroupInput } from "./input-group";
import { Label } from "./label";
import { Textarea } from "./textarea";

const classes = (html: string) => (html.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");


test("Input carries the Hairline field classes", () => {
  const got = classes(renderToStaticMarkup(<Input />));
  for (const name of [
    ...FIELD_LOOK,
    "outline-1",
    "-outline-offset-1",
    "focus-visible:outline-ring",
    "h-8",
    "pointer-coarse:h-11",
    "w-full",
    "min-w-0",
    "px-2.5",
  ])
    expect(got, name).toContain(name);
  expect(renderToStaticMarkup(<Input />)).toContain('data-slot="input"');
});

test("a className height replaces h-8", () => {
  const got = classes(renderToStaticMarkup(<Input className="h-10" />));
  expect(got).toContain("h-10");
  expect(got).not.toContain("h-8");
});

test("Label is a native label that passes htmlFor", () => {
  const html = renderToStaticMarkup(<Label htmlFor="email">Email</Label>);
  expect(html).toMatch(/^<label/);
  expect(html).toContain('for="email"');
  expect(html).toContain('data-slot="label"');
  for (const name of ["text-sm", "font-medium", "leading-5", "select-none"]) expect(classes(html), name).toContain(name);
});

test("no site-only tokens", () => {
  for (const file of ["input", "label"]) {
    const source = readFileSync(`src/registry/perception/ui/${file}.tsx`, "utf8");
    expect(source, file).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b|logo-/);
  }
});

test("hover never hides the red border of an invalid field", () => {
  const got = classes(renderToStaticMarkup(<Input aria-invalid />));
  expect(got).toContain("enabled:not-aria-invalid:not-data-invalid:hover:border-foreground/25");
  expect(got).not.toContain("enabled:hover:border-foreground/25");
});

test("a className text size wins on every pointer", () => {
  for (const html of [
    renderToStaticMarkup(<Input className="text-lg" />),
    // The textarea itself, inside the box that draws its border.
    renderToStaticMarkup(<Textarea className="text-lg" />).replace(/^<div[^>]*>/, ""),
    renderToStaticMarkup(<InputGroupInput className="text-lg" />),
  ]) {
    const got = classes(html);
    expect(got).toContain("text-lg");
    expect(got).not.toContain("text-[length:var(--field-text,1rem)]");
    expect(got).not.toContain("pointer-fine:text-sm");
  }
});
