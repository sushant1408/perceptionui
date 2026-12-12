import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { FIELD_LOOK } from "../../field-look";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText } from "./input-group";

const classOf = (html: string, slot: string) =>
  (html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0].match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

const group = renderToStaticMarkup(
  <InputGroup>
    <InputGroupAddon>
      <InputGroupText>perceptionui.dev/</InputGroupText>
    </InputGroupAddon>
    <InputGroupInput />
    <InputGroupAddon align="inline-end">
      <InputGroupButton size="icon-xs" aria-label="Copy">
        C
      </InputGroupButton>
    </InputGroupAddon>
  </InputGroup>,
);

test("the group carries the field look and the control carries none", () => {
  const outer = classOf(group, "input-group");
  // The group is a div: the field look minus the states only a control can have, which it reads with has-[].
  const controlOnly = /^(placeholder:|data-invalid|aria-invalid|disabled:|enabled:|text-base|pointer-fine)/;
  for (const name of FIELD_LOOK.filter((n) => !controlOnly.test(n))) expect(outer, name).toContain(name);
  expect(outer).not.toContain("enabled:hover:border-foreground/25");
  expect(outer).toEqual(expect.arrayContaining(["h-8", "pointer-coarse:h-11"]));
  expect(outer.join(" ")).toContain("has-[[data-slot=input-group-control]:focus-visible]:outline-2");
  expect(outer.join(" ")).toContain("border-destructive");
  expect(group).toContain('role="group"');
  const control = classOf(group, "input-group-control");
  expect(control).toEqual(expect.arrayContaining(["border-0", "bg-transparent", "outline-none", "text-base", "pointer-fine:text-sm"]));
  expect(control).not.toContain("border-input");
  expect(control.join(" ")).not.toContain("focus-visible:outline-2");
});

test("a className height on the group replaces h-8", () => {
  const outer = classOf(renderToStaticMarkup(<InputGroup className="h-12" />), "input-group");
  expect(outer).toContain("h-12");
  expect(outer).not.toContain("h-8");
});

test("InputGroupButton is 24px with 4px corners and 32px on touch", () => {
  const xs = classOf(renderToStaticMarkup(<InputGroupButton>Copy</InputGroupButton>), "input-group-button");
  expect(xs).toEqual(expect.arrayContaining(["h-6", "rounded-[4px]", "pointer-coarse:h-8"]));
  expect(xs).not.toContain("h-8");
  const icon = classOf(renderToStaticMarkup(<InputGroupButton size="icon-xs" aria-label="Copy" />), "input-group-button");
  expect(icon).toEqual(expect.arrayContaining(["size-6", "rounded-[4px]", "pointer-coarse:size-8"]));
  expect(icon).not.toContain("size-8");
  expect(renderToStaticMarkup(<InputGroupButton>Copy</InputGroupButton>)).toContain('data-variant="ghost"');
});

test("addons align to either side or above and below", () => {
  for (const align of ["inline-start", "inline-end", "block-start", "block-end"] as const)
    expect(renderToStaticMarkup(<InputGroupAddon align={align} />)).toContain(`data-align="${align}"`);
  expect(renderToStaticMarkup(<InputGroupAddon />)).toContain('data-align="inline-start"');
});

test("no site-only tokens", () => {
  const source = readFileSync("src/registry/perception/ui/input-group.tsx", "utf8");
  expect(source).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b|logo-/);
});

test("a disabled group doesn't tint on hover", () => {
  const outer = classOf(renderToStaticMarkup(<InputGroup />), "input-group");
  expect(outer).toContain("not-has-[[data-slot=input-group-control]:disabled]:hover:border-foreground/25");
  expect(outer).not.toContain("hover:border-foreground/25");
});
