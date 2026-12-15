import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const source = readFileSync("src/registry/perception/ui/context-menu.tsx", "utf8");

test("destructive items are red and stay red when highlighted", () => {
  expect(source).toContain("text-destructive data-highlighted:bg-destructive/10 data-highlighted:text-destructive");
});

test("examples name the gesture for the pointer: right click with a mouse, long press on touch", () => {
  const demo = readFileSync("src/registry/perception/examples/context-menu-demo.tsx", "utf8");
  expect(demo).toContain("Right click here");
  expect(demo).toContain("Long press here");
  expect(demo).toContain("pointer-coarse:hidden");
  expect(demo).toContain("pointer-coarse:inline");
});

test("no site-only tokens", () => {
  expect(source).not.toMatch(/\b(brand|primary-hover|logo-)/);
});
