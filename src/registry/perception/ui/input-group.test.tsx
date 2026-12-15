import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { FIELD_LOOK } from "../../field-look";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, InputGroupTextarea } from "./input-group";

const unescape = (text: string) => text.replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<");
const classOf = (html: string, slot: string) =>
  unescape(html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0].match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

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
  const controlOnly = /^(placeholder:|data-invalid|aria-invalid|disabled:|enabled:|text-\[length|pointer-fine)/;
  for (const name of FIELD_LOOK.filter((n) => !controlOnly.test(n))) expect(outer, name).toContain(name);
  expect(outer).not.toContain("enabled:hover:border-foreground/25");
  expect(outer).toEqual(expect.arrayContaining(["h-8", "pointer-coarse:h-11"]));
  expect(outer.join(" ")).toContain("has-[[data-slot=input-group-control]:focus-visible]:outline-ring");
  expect(outer.join(" ")).toContain("border-destructive");
  expect(group).toContain('role="group"');
  const control = classOf(group, "input-group-control");
  expect(control).toEqual(
    expect.arrayContaining(["border-0", "bg-transparent", "outline-none", "text-[length:var(--field-text,1rem)]", "pointer-fine:[--field-text:0.875rem]"]),
  );
  expect(control).not.toContain("border-input");
  expect(control.join(" ")).not.toContain("outline-1");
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

test("addons set the input's padding from the group, in any order", () => {
  const outer = classOf(renderToStaticMarkup(<InputGroup />), "input-group").join(" ");
  expect(outer).toContain("has-[>[data-align=inline-start]]:[--input-group-pl:0px]");
  expect(outer).toContain("has-[>[data-align=inline-end]]:[--input-group-pr:0.25rem]");
  const control = classOf(renderToStaticMarkup(<InputGroupInput />), "input-group-control");
  expect(control).toEqual(expect.arrayContaining(["pl-[var(--input-group-pl,0.625rem)]", "pr-[var(--input-group-pr,0.625rem)]"]));
  expect(control.join(" ")).not.toContain("~");
});

test("a className padding on the input wins", () => {
  const control = classOf(renderToStaticMarkup(<InputGroupInput className="pl-4" />), "input-group-control");
  expect(control).toContain("pl-4");
  expect(control.join(" ")).not.toContain("pl-[var(");
});

test("a group textarea grows to maxRows lines and scrolls under a one-line fade", () => {
  const html = renderToStaticMarkup(
    <InputGroup>
      <InputGroupTextarea />
    </InputGroup>,
  );
  const got = classOf(html, "input-group-control");
  for (const name of ["field-sizing-content", "max-h-[calc(var(--field-leading,1.5rem)*var(--max-rows)+1rem)]", "scroll-fade", "[--scroll-fade-size:var(--field-leading,1.5rem)]"])
    expect(got, name).toContain(name);
  expect(html).toMatch(/style="--max-rows:10"/);
  const four = renderToStaticMarkup(
    <InputGroup>
      <InputGroupTextarea maxRows={4} fade={false} />
    </InputGroup>,
  );
  expect(four).toMatch(/style="--max-rows:4"/);
  expect(classOf(four, "input-group-control")).not.toContain("scroll-fade");
});
