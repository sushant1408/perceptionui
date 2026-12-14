import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { popupItemClasses, popupSurfaceClasses } from "../../popup-look";

const source = readFileSync("src/registry/perception/ui/combobox.tsx", "utf8");

test("the input looks like an Input and grows to 16px text on touch", () => {
  for (const name of [
    "h-8",
    "rounded-lg",
    "border-input",
    "bg-transparent",
    "pointer-coarse:h-11",
    "text-[length:var(--field-text,1rem)]",
    "pointer-fine:[--field-text:0.875rem]",
    "hover:border-foreground/25",
    "outline-ring",
    "border-destructive",
  ]) {
    expect(source, name).toContain(name);
  }
});

test("chips are 24px with a remove button", () => {
  expect(source).toMatch(/data-slot="combobox-chip"[\s\S]*h-6 [^"]*rounded-md bg-secondary/);
  expect(source).toMatch(/<BaseCombobox\.ChipRemove/);
});

test("the trigger and clear buttons are labeled for screen readers", () => {
  expect(source).toMatch(/aria-label="Open list"/);
  expect(source).toMatch(/aria-label="Clear"/);
});

test("the popup and items use the shared popup look, at least the field's width", () => {
  for (const name of [...popupSurfaceClasses, ...popupItemClasses, "p-1", "min-w-(--anchor-width)"]) {
    expect(source, name).toContain(name);
  }
});

test("no site-only tokens", () => {
  expect(source).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});

test("the empty text stays in the accessibility tree when it has nothing to say, so it's announced when it appears", () => {
  expect(source).not.toMatch(/(?<!data-)empty:hidden/);
  expect(source).toMatch(/(?<!data-)empty:p-0/);
});

test("on touch the chip remove button has a 44px tap area, and chips sit far enough apart that tap areas don't overlap", () => {
  // A 28px button with 8px on every side is 44px.
  expect(source).toMatch(/data-slot="combobox-chip-remove"[\s\S]*?pointer-coarse:size-7[^"]*pointer-coarse:before:absolute[^"]*pointer-coarse:before:-inset-2/);
  // The area reaches 6px past a 32px chip on each side, so rows and neighbors need 12px between them.
  expect(source).toMatch(/data-slot="combobox-chips"[^>]*pointer-coarse:gap-3/);
});

test("the list reaches the popup's edges, so full-width separators don't make it scroll sideways", () => {
  expect(source).toMatch(/data-slot="combobox-list"[\s\S]{0,400}?"-mx-1 [^"]*\spx-1[\s"]/);
});

test("the empty text wraps to the field's width instead of stretching the popup", () => {
  expect(source).toMatch(/data-slot="combobox-empty"[\s\S]{0,300}?max-w-\[calc\(var\(--anchor-width\)-0\.5rem\)\][^"]*text-balance/);
});
