import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { popupItemClasses, popupSurfaceClasses } from "../../popup-look";

const source = readFileSync("src/registry/perception/ui/select.tsx", "utf8");
const part = (name: string) => source.slice(source.indexOf(`function ${name}(`), source.indexOf("\nfunction ", source.indexOf(`function ${name}(`) + 1));

test("the trigger looks like an Input", () => {
  const trigger = part("SelectTrigger") + source.slice(source.indexOf("const sizes"), source.indexOf("export interface SelectTriggerOwnProps"));
  for (const name of [
    "h-8",
    "rounded-lg",
    "border-input",
    "bg-transparent",
    "pointer-coarse:h-11",
    "text-[length:var(--field-text,1rem)]",
    "pointer-fine:[--field-text:0.875rem]",
    "hover:border-foreground/25",
    "outline-1",
    "-outline-offset-1",
    "focus-visible:outline-ring",
  ]) {
    expect(trigger, name).toContain(name);
  }
});

test("sm trigger is 28px", () => {
  expect(source).toMatch(/sm: "h-7/);
});

test("invalid border", () => {
  expect(part("SelectTrigger")).toMatch(/data-invalid:border-destructive/);
  expect(part("SelectTrigger")).toMatch(/aria-invalid:border-destructive/);
});

test("a className width wins: className is merged last", () => {
  expect(part("SelectTrigger")).toMatch(/sizes\[size\],\s*typeof className === "function" \? className\(state\) : className,\s*\)/);
});

test("the popup and items use the shared popup look, at least the trigger's width", () => {
  const content = part("SelectContent");
  for (const name of [...popupSurfaceClasses, "p-1", "min-w-(--anchor-width)"]) expect(content, name).toContain(name);
  for (const name of popupItemClasses) expect(part("SelectItem"), name).toContain(name);
});

test("no site-only tokens", () => {
  expect(source).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});

test("the list reaches the popup's edges, so full-width separators don't make it scroll sideways", () => {
  expect(source).toMatch(/data-slot="select-list"[\s\S]{0,400}?"-mx-1 [^"]*\spx-1[\s"]/);
});

test("the scroll arrows sit 1px inside the popup, so its hairline edge stays visible around them", () => {
  const source = readFileSync("src/registry/perception/ui/select.tsx", "utf8");
  const arrow = source.match(/const scrollArrow =\s*"([^"]*)"/)?.[1].split(" ") ?? [];
  expect(arrow).toContain("inset-x-px");
  expect(arrow).not.toContain("inset-x-0");
  expect(source).toMatch(/data-slot="select-scroll-up" className=\{cn\(scrollArrow, "top-px rounded-t-\[11px\]"\)\}/);
  expect(source).toMatch(/data-slot="select-scroll-down" className=\{cn\(scrollArrow, "bottom-px rounded-b-\[11px\]"\)\}/);
});
