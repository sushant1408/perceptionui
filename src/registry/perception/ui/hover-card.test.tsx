import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const source = readFileSync("src/registry/perception/ui/hover-card.tsx", "utf8");

test("no site-only tokens", () => {
  expect(source).not.toMatch(/\b(brand|primary-hover|logo-)/);
});
