import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const source = readFileSync("src/registry/perception/ui/navigation-menu.tsx", "utf8");
const demo = readFileSync("src/registry/perception/examples/navigation-menu-demo.tsx", "utf8");

const curve = "cubic-bezier(0.32,0.72,0,1)";

test("no site-only tokens", () => {
  expect(source).not.toMatch(/\b(brand|primary-hover|logo-)/);
});

test("moving between panels animates size and position over 200ms, instant on first open", () => {
  // The positioner glides to the new trigger; Base UI marks the first open data-instant.
  const positioner = source.match(/data-slot="navigation-menu-positioner"[\s\S]*?className="([^"]+)"/)?.[1] ?? "";
  for (const name of ["transition-[top,left,right,bottom]", "duration-200", `ease-[${curve}]`, "data-instant:transition-none", "motion-reduce:transition-none"]) {
    expect(positioner.split(/\s+/), name).toContain(name);
  }
  // The popup resizes on the same timing and keeps the shared 120ms fade.
  expect(source).toContain(`[transition:opacity_120ms_ease-out,width_200ms_${curve},height_200ms_${curve}]`);
  expect(source).toContain("motion-reduce:[transition:opacity_120ms_ease-out]");
});

test("the chevron turns when open and reduced motion stops it", () => {
  const icon = source.match(/<NavigationMenuPrimitive\.Icon[\s\S]*?className="([^"]+)"/)?.[1] ?? "";
  for (const name of ["transition-transform", "duration-200", `ease-[${curve}]`, "data-popup-open:rotate-180", "motion-reduce:transition-none"]) {
    expect(icon.split(/\s+/), name).toContain(name);
  }
  expect(source).toMatch(/ChevronDown/);
});

test("two-column panels collapse to one below 500px", () => {
  expect(demo).toMatch(/grid-cols-2[^"]*max-\[500px\]:grid-cols-1|max-\[500px\]:grid-cols-1[^"]*grid-cols-2/);
});
