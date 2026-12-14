import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { popupItemClasses, popupSurfaceClasses } from "../../popup-look";

const source = readFileSync("src/registry/perception/ui/autocomplete.tsx", "utf8");
const combobox = readFileSync("src/registry/perception/ui/combobox.tsx", "utf8");
const block = (text: string, start: string) => text.slice(text.indexOf(start), text.indexOf(");\n", text.indexOf(start)));

test("the input looks like an Input: the same field classes as Combobox", () => {
  // The same classes, each pointing at its own input.
  expect(block(source, "const field = cn(").replaceAll("autocomplete-input", "combobox-input")).toBe(
    block(combobox, "const field = cn("),
  );
  expect(source).toContain("h-8 pointer-coarse:h-11");
});

test("items have no selected mark: an autocomplete suggests, it doesn't select", () => {
  expect(source).not.toMatch(/ItemIndicator|CheckIcon/);
  for (const name of popupItemClasses) expect(source, name).toContain(name);
});

test("the popup has the shared surface, at least the field's width", () => {
  for (const name of [...popupSurfaceClasses, "p-1", "min-w-(--anchor-width)"]) expect(source, name).toContain(name);
});

test("no site-only tokens", () => {
  expect(source).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});

test("the empty and status text stay in the accessibility tree, so they're announced when they appear", () => {
  expect(source).not.toMatch(/(?<!data-)empty:hidden/);
  expect(source.match(/(?<!data-)empty:p-0/g)?.length).toBe(2);
});

test("the list reaches the popup's edges, so full-width separators don't make it scroll sideways", () => {
  expect(source).toMatch(/data-slot="autocomplete-list"[\s\S]{0,400}?"-mx-1 [^"]*\spx-1[\s"]/);
});

test("the empty and status text wrap to the field's width instead of stretching the popup", () => {
  for (const slot of ["autocomplete-empty", "autocomplete-status"]) {
    expect(source).toMatch(new RegExp(`data-slot="${slot}"[\\s\\S]{0,300}?max-w-\\[calc\\(var\\(--anchor-width\\)-0\\.5rem\\)\\][^"]*text-balance`));
  }
});
