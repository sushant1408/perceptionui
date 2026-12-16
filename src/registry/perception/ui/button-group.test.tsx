import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { ButtonGroup, ButtonGroupSeparator } from "./button-group";

const unescape = (text: string) => text.replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<");
const classOf = (html: string, slot: string) =>
  unescape(html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0].match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

test("horizontal groups square the inner corners and collapse borders", () => {
  const html = renderToStaticMarkup(<ButtonGroup aria-label="Message actions" />);
  expect(html).toContain('role="group"');
  expect(html).toContain('data-orientation="horizontal"');
  const got = classOf(html, "button-group").join(" ");
  for (const name of [
    "[&>*:not(:first-child)]:rounded-l-none",
    "[&>*:has(~:not([data-base-ui-focus-guard],[aria-owns]))]:rounded-r-none",
    "[&>*:not(:first-child):not([data-slot=button-group])]:-ml-px",
  ])
    expect(got, name).toContain(name);
});

test("groups inside a group are spaced apart, not overlapped", () => {
  const got = classOf(renderToStaticMarkup(<ButtonGroup />), "button-group");
  expect(got).toContain("has-[>[data-slot=button-group]]:gap-2");
  expect(got).not.toContain("[&>*:not(:first-child)]:-ml-px");
  const vertical = classOf(renderToStaticMarkup(<ButtonGroup orientation="vertical" />), "button-group");
  expect(vertical).toContain("[&>*:not(:first-child):not([data-slot=button-group])]:-mt-px");
});

test("vertical groups do the same top to bottom", () => {
  const got = classOf(renderToStaticMarkup(<ButtonGroup orientation="vertical" />), "button-group").join(" ");
  for (const name of [
    "flex-col",
    "[&>*:not(:first-child)]:rounded-t-none",
    "[&>*:has(~:not([data-base-ui-focus-guard],[aria-owns]))]:rounded-b-none",
    "[&>*:not(:first-child):not([data-slot=button-group])]:-mt-px",
  ])
    expect(got, name).toContain(name);
  expect(got).not.toContain("rounded-l-none");
});

test("a focused child sits above its neighbors", () => {
  expect(classOf(renderToStaticMarkup(<ButtonGroup />), "button-group").join(" ")).toContain("[&>*:focus-visible]:z-10");
});

test("the separator follows the orientation and can be recolored", () => {
  const horizontal = classOf(renderToStaticMarkup(<ButtonGroupSeparator />), "button-group-separator");
  expect(horizontal).toEqual(expect.arrayContaining(["w-px", "self-stretch", "bg-input"]));
  const vertical = classOf(renderToStaticMarkup(<ButtonGroupSeparator orientation="horizontal" />), "button-group-separator");
  expect(vertical).toEqual(expect.arrayContaining(["h-px", "bg-input"]));
  const tinted = classOf(renderToStaticMarkup(<ButtonGroupSeparator className="bg-primary-foreground/20" />), "button-group-separator");
  expect(tinted).toContain("bg-primary-foreground/20");
  expect(tinted).not.toContain("bg-input");
});

test("no site-only tokens", () => {
  const source = readFileSync("src/registry/perception/ui/button-group.tsx", "utf8");
  expect(source).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b|logo-/);
});

test("joined buttons don't shrink on press, so shared borders stay joined", () => {
  expect(classOf(renderToStaticMarkup(<ButtonGroup />), "button-group").join(" ")).toContain("[&>*:active]:scale-100");
});

test("on touch, small and icon buttons grow to 44px and drop their hit areas, so neighbors never overlap", () => {
  const got = classOf(renderToStaticMarkup(<ButtonGroup />), "button-group").join(" ");
  for (const name of [
    "pointer-coarse:[&>[data-size=sm]]:h-11",
    "pointer-coarse:[&>[data-size=icon]]:size-11",
    "pointer-coarse:[&>[data-size=icon-sm]]:size-11",
    "pointer-coarse:[&>*]:before:hidden",
  ])
    expect(got, name).toContain(name);
});

test("the separator paints above the button that overlaps it", () => {
  expect(classOf(renderToStaticMarkup(<ButtonGroupSeparator />), "button-group-separator")).toContain("z-10");
});

test("grouped xs buttons grow to 44px on touch", () => {
  const group = classOf(renderToStaticMarkup(<ButtonGroup />), "button-group");
  expect(group).toEqual(expect.arrayContaining(["pointer-coarse:[&>[data-size=xs]]:h-11", "pointer-coarse:[&>[data-size=icon-xs]]:size-11"]));
});

// An open menu or popover adds hidden focus guards (and an aria-owns span) after its trigger, inside
// the group. Counting those as buttons squared the last button's outer corners while it was open.
test("the last button keeps its outer corners while its menu is open", () => {
  const got = classOf(renderToStaticMarkup(<ButtonGroup />), "button-group").join(" ");
  expect(got).not.toContain(":not(:last-child)");
});
