import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { frontLayerPath } from "@/components/brand/logo-geometry";

test("icon.svg matches the shared geometry and switches with the browser theme", () => {
  const svg = readFileSync("src/app/icon.svg", "utf8");
  expect(svg).toContain('x="36" y="14" width="50" height="50" rx="13"');
  expect(svg).toContain(frontLayerPath());
  expect(svg).toContain("prefers-color-scheme: light");
  for (const hex of ["#71726e", "#bcf610", "#0e0f0c", "#89b307"]) {
    expect(svg.toLowerCase()).toContain(hex);
  }
});

test("starter assets are gone", () => {
  for (const file of [
    "src/app/favicon.ico",
    "public/next.svg",
    "public/vercel.svg",
    "public/file.svg",
    "public/globe.svg",
    "public/window.svg",
  ]) {
    expect(existsSync(file), file).toBe(false);
  }
  expect(existsSync("src/app/proto")).toBe(false);
});
