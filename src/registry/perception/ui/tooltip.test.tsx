import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const source = readFileSync("src/registry/perception/ui/tooltip.tsx", "utf8");

test("content is a small inverted label that fades", () => {
  for (const name of [
    "rounded-md",
    "bg-foreground",
    "px-2",
    "py-1",
    "text-xs",
    "text-background",
    "max-w-64",
    "transition-opacity",
    "duration-120",
    "data-starting-style:opacity-0",
    "data-ending-style:opacity-0",
    "data-instant:transition-none",
  ]) {
    expect(source, name).toContain(name);
  }
});

test("it sits 6px from its trigger, or 8px with the arrow in the gap", () => {
  expect(source).toMatch(/sideOffset = arrow \? 8 : 6/);
});

test("the first tooltip waits 500ms", () => {
  expect(source).toMatch(/delay = 500/);
});

test("no site-only tokens", () => {
  expect(source).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
