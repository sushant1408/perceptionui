import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const source = readFileSync("src/registry/perception/ui/input-otp.tsx", "utf8");

test("slots are square at the control height, 44px on touch, with steady digits", () => {
  for (const name of ["size-8", "pointer-coarse:size-11", "text-center", "tabular-nums", "border-input", "rounded-lg"]) {
    expect(source, name).toContain(name);
  }
});

test("joined slots share borders and only the outer corners round", () => {
  for (const name of [
    "*:data-[slot=input-otp-slot]:rounded-none",
    "*:data-[slot=input-otp-slot]:first:rounded-l-lg",
    "*:data-[slot=input-otp-slot]:last:rounded-r-lg",
    "*:data-[slot=input-otp-slot]:not-first:-ml-px",
  ]) {
    expect(source, name).toContain(name);
  }
  // The focused or hovered slot sits above its neighbors, so its whole border shows.
  expect(source).toMatch(/focus-visible:z-10/);
  expect(source).toMatch(/hover:z-10/);
});

test("invalid and disabled states", () => {
  expect(source).toMatch(/data-invalid:border-destructive/);
  expect(source).toMatch(/has-data-disabled:opacity-50|data-disabled:opacity-50/);
});

test("no site-only tokens", () => {
  expect(source).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
