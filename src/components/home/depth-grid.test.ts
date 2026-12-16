import { expect, test } from "vitest";
import { DEPTH_GRID, ease, lift, separation } from "@/components/home/depth-grid-math";

test("tiles lift fully under the pointer and fall away with distance", () => {
  expect(lift(0)).toBe(1);
  expect(lift(DEPTH_GRID.reach)).toBeCloseTo(Math.exp(-1), 5);
  expect(lift(DEPTH_GRID.reach * 3)).toBeLessThan(0.001);
});

test("at full lift the layers sit apart in the logo's proportions", () => {
  // The logo's back layer sits 22 units up and right of the front, on a 50-unit layer.
  expect(separation(1)).toBeCloseTo(DEPTH_GRID.tile * (22 / 50), 5);
  expect(separation(0)).toBe(0);
});

test("each tile eases toward its target and snaps once it is close enough to stop drawing", () => {
  expect(ease(0, 1)).toBeCloseTo(DEPTH_GRID.follow, 5);
  expect(ease(0.9995, 1)).toBe(1);
  expect(ease(0.0004, 0)).toBe(0);
});
