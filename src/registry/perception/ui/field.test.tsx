import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldItem,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "./field";

const classes = (html: string) => (html.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

test("orientation picks the layout", () => {
  const vertical = renderToStaticMarkup(<Field />);
  expect(classes(vertical)).toEqual(expect.arrayContaining(["flex", "flex-col", "gap-2"]));
  expect(vertical).toContain('data-orientation="vertical"');
  const horizontal = renderToStaticMarkup(<Field orientation="horizontal" />);
  expect(classes(horizontal)).toEqual(expect.arrayContaining(["flex-row", "items-start", "justify-between", "gap-6"]));
  expect(classes(horizontal)).not.toContain("flex-col");
  expect(horizontal).toContain('data-orientation="horizontal"');
});

test("labels, descriptions, errors and legends have their text styles", () => {
  const html = renderToStaticMarkup(
    <Field>
      <FieldLabel>Name</FieldLabel>
      <FieldDescription>Shown to your team.</FieldDescription>
    </Field>,
  );
  const label = html.match(/<label[^>]*class="([^"]*)"/)![1].split(" ");
  expect(label).toEqual(expect.arrayContaining(["text-sm", "font-medium", "leading-5"]));
  const description = html.match(/<p[^>]*class="([^"]*)"/)![1].split(" ");
  expect(description).toEqual(expect.arrayContaining(["text-[13px]", "leading-5", "text-muted-foreground"]));
  const legend = classes(renderToStaticMarkup(<FieldSet><FieldLegend>Billing</FieldLegend></FieldSet>).replace(/^<fieldset[^>]*>/, ""));
  expect(legend).toEqual(expect.arrayContaining(["text-sm", "font-medium"]));
});

test("FieldError shows the alert icon before its message", () => {
  const html = renderToStaticMarkup(
    <Field invalid>
      <FieldError match>Give the workspace a name.</FieldError>
    </Field>,
  );
  expect(html).toMatch(/<svg[^>]*lucide-circle-alert[\s\S]*Give the workspace a name\./);
  expect(html).toMatch(/aria-hidden="true"/);
  expect(html).toContain("text-destructive");
});

test("every part names its slot and merges className last", () => {
  const parts: [string, string][] = [
    ["field", renderToStaticMarkup(<Field className="gap-9" />)],
    ["field-content", renderToStaticMarkup(<FieldContent className="gap-9" />)],
    ["field-group", renderToStaticMarkup(<FieldGroup className="gap-9" />)],
    ["field-set", renderToStaticMarkup(<FieldSet className="gap-9" />)],
    ["field-item", renderToStaticMarkup(<Field><FieldItem className="gap-9" /></Field>).replace(/^<div[^>]*>/, "")],
  ];
  for (const [slot, html] of parts) {
    expect(html, slot).toContain(`data-slot="${slot}"`);
    expect(classes(html), slot).toContain("gap-9");
    expect(classes(html), slot).not.toContain("gap-2");
    expect(classes(html), slot).not.toContain("gap-5");
  }
  expect(renderToStaticMarkup(<FieldSeparator />)).toContain('data-slot="field-separator"');
});

test("no site-only tokens", () => {
  const source = readFileSync("src/registry/perception/ui/field.tsx", "utf8");
  expect(source).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b|logo-/);
});

test("a choice row is 44px tall on touch", () => {
  const html = renderToStaticMarkup(<Field><FieldItem /></Field>);
  const row = html.match(/<div[^>]*data-slot="field-item"[^>]*>/)?.[0] ?? "";
  expect(classes(row)).toContain("pointer-coarse:min-h-11");
});

test("a label inside a choice row stretches to the row's height, so the whole row is tappable", () => {
  const html = renderToStaticMarkup(<Field><FieldItem /></Field>);
  const row = html.match(/<div[^>]*data-slot="field-item"[^>]*>/)?.[0] ?? "";
  const decoded = row.replaceAll("&amp;", "&").replaceAll("&gt;", ">");
  expect(classes(decoded)).toContain("[&>[data-slot=field-label]]:self-stretch");
});
