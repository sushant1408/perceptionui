import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { popupItemClasses, popupSurfaceClasses } from "../../popup-look";

const source = readFileSync("src/registry/perception/ui/dropdown-menu.tsx", "utf8");

test("destructive items are red and tint red when highlighted", () => {
  expect(source).toMatch(/destructive: "text-destructive data-highlighted:bg-destructive\/10 data-highlighted:text-destructive/);
});

test("items grow to 44px on touch, with 16px text", () => {
  for (const name of popupItemClasses) expect(source, name).toContain(name);
});

test("the popup has the shared surface, at least 192px wide", () => {
  for (const name of [...popupSurfaceClasses, "p-1", "min-w-48"]) expect(source, name).toContain(name);
});

test("checkbox and radio indicators sit in a fixed 16px slot at the start", () => {
  expect(source).toMatch(/const indicatorSlot = "pointer-events-none absolute left-2 flex size-4/);
});

test("no site-only tokens", () => {
  expect(source).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});

test("item labels stay on one line, so a long label widens the menu instead of spilling out of its row", () => {
  expect(source).toMatch(/const item = cn\(\s*"relative flex h-8 w-full cursor-default items-center gap-2 rounded-lg px-2 text-sm whitespace-nowrap/);
});

