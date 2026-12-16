import { afterEach, expect, test, vi } from "vitest";
import {
  colorAt,
  formatColor,
  formatGradient,
  type Gradient,
  isGradient,
  MAX_STOPS,
  MIN_STOPS,
  parseColor,
  parseGradient,
  seedGradient,
  stopInWidestGap,
  toOklch,
  withoutStop,
  withStop,
} from "./color";

afterEach(() => vi.restoreAllMocks());

const c = (text: string) => parseColor(text)!;
const two = (type: Gradient["type"] = "linear", angle = 90): Gradient => ({
  type,
  angle,
  stops: [
    { id: 0, color: c("#89b307"), position: 0 },
    { id: 1, color: c("#3b82f6"), position: 100 },
  ],
});

test("gradients are written in oklch with stops in position order", () => {
  expect(formatGradient(two(), "hex")).toBe("linear-gradient(90deg in oklch, #89b307 0%, #3b82f6 100%)");
  expect(formatGradient(two("radial"), "hex")).toBe("radial-gradient(circle in oklch, #89b307 0%, #3b82f6 100%)");
  expect(formatGradient(two("conic", 45), "hex")).toBe("conic-gradient(from 45deg in oklch, #89b307 0%, #3b82f6 100%)");
  const crossed: Gradient = { ...two(), stops: [{ ...two().stops[0], position: 80 }, { ...two().stops[1], position: 20 }] };
  expect(formatGradient(crossed, "hex")).toBe("linear-gradient(90deg in oklch, #3b82f6 20%, #89b307 80%)");
  expect(formatGradient(two(), "rgb")).toContain("rgb(137, 179, 7) 0%");
});

test("what the picker writes parses back to the same gradient", () => {
  for (const g of [two(), two("radial"), two("conic", 270)]) {
    const written = formatGradient(g, "hex");
    expect(formatGradient(parseGradient(written)!, "hex")).toBe(written);
  }
  const oklch = formatGradient(two(), "oklch");
  expect(formatGradient(parseGradient(oklch)!, "hex")).toBe(formatGradient(two(), "hex"));
});

test("hand-written forms parse", () => {
  expect(parseGradient("linear-gradient(to right, red, blue)")!.angle).toBe(90);
  expect(parseGradient("linear-gradient(to top, red, blue)")!.angle).toBe(0);
  expect(parseGradient("linear-gradient(to bottom left, red, blue)")!.angle).toBe(225);
  expect(parseGradient("linear-gradient(0.25turn, red, blue)")!.angle).toBe(90);
  expect(parseGradient("linear-gradient(red, blue)")!.angle).toBe(180);
  const spread = parseGradient("linear-gradient(red, lime, blue)")!;
  expect(spread.stops.map((s) => s.position)).toEqual([0, 50, 100]);
  expect(spread.stops.map((s) => s.id)).toEqual([0, 1, 2]);
  const clear = parseGradient("radial-gradient(transparent, #000 60%)")!;
  expect(clear.type).toBe("radial");
  expect(clear.stops[0].color.alpha).toBe(0);
  expect(clear.stops[1].position).toBe(60);
  expect(parseGradient("conic-gradient(from 0.5turn, red, blue)")!.angle).toBe(180);
});

test("gradients it can't hold are refused", () => {
  for (const text of [
    "repeating-linear-gradient(90deg, red, blue 20%)",
    "linear-gradient(red, blue), linear-gradient(lime, pink)",
    "linear-gradient(red, 30%, blue)",
    "radial-gradient(at 10% 10%, red, blue)",
    "radial-gradient(ellipse 40px 20px, red, blue)",
    "linear-gradient(red 10% 20%, blue)",
    "linear-gradient(red, orange, yellow, lime, blue, purple)",
    "linear-gradient(red)",
    "linear-gradient(90deg, nope, blue)",
    "#3b82f6",
  ]) {
    expect(parseGradient(text), text).toBeUndefined();
  }
});

test("isGradient tells gradients from colors", () => {
  expect(isGradient(" linear-gradient(red, blue)")).toBe(true);
  expect(isGradient("conic-gradient(red, blue)")).toBe(true);
  expect(isGradient("#3b82f6")).toBe(false);
});

test("colorAt blends in oklch", () => {
  const g: Gradient = { type: "linear", angle: 90, stops: [{ id: 0, color: c("#000"), position: 0 }, { id: 1, color: c("#fff"), position: 100 }] };
  expect(toOklch(colorAt(g, 50)).l).toBeCloseTo(0.5, 2);
  expect(formatColor(colorAt(g, 0), "hex")).toBe("#000000");
  expect(formatColor(colorAt(g, 100), "hex")).toBe("#ffffff");
  const crossed: Gradient = { ...g, stops: [{ ...g.stops[0], position: 100 }, { ...g.stops[1], position: 0 }] };
  expect(formatColor(colorAt(crossed, 0), "hex")).toBe("#ffffff");
});

test("the seed is the color and a lighter shade, darker when light", () => {
  const dark = seedGradient(c("#3b82f6"));
  expect(dark.type).toBe("linear");
  expect(dark.angle).toBe(90);
  expect(dark.stops.map((s) => s.position)).toEqual([0, 100]);
  expect(formatColor(dark.stops[0].color, "hex")).toBe("#3b82f6");
  expect(toOklch(dark.stops[1].color).l).toBeGreaterThan(toOklch(dark.stops[0].color).l);
  const light = seedGradient(c("#f5f5a0"));
  expect(toOklch(light.stops[1].color).l).toBeLessThan(toOklch(light.stops[0].color).l);
});

test("a sixth stop and a removal below two are refused", () => {
  expect(MIN_STOPS).toBe(2);
  expect(MAX_STOPS).toBe(5);
  let g = two();
  for (let i = 0; i < 6; i++) g = withStop(g, stopInWidestGap(g));
  expect(g.stops).toHaveLength(5);
  let small = two();
  small = withoutStop(small, 0);
  expect(small.stops).toHaveLength(2);
  expect(withoutStop(g, g.stops[2].id).stops).toHaveLength(4);
});

test("a new stop goes in the middle of the widest gap with the color found there", () => {
  const g: Gradient = { ...two(), stops: [...two().stops, { id: 7, color: c("#ff0000"), position: 20 }] };
  const stop = stopInWidestGap(g);
  expect(stop.position).toBe(60);
  expect(stop.id).toBe(8);
  expect(formatColor(stop.color, "hex")).toBe(formatColor(colorAt(g, 60), "hex"));
});

test("a blend toward transparent keeps the color, as browsers premultiply", () => {
  const g = parseGradient("linear-gradient(to right, transparent, red)")!;
  expect(formatColor(colorAt(g, 50), "rgb")).toMatch(/^rgba\(25[45], [01], [01], 0\.5\)$/);
});

test("hand-written positions follow CSS: a bare 0 angle, out-of-order stops, nothing outside 0 to 100%", () => {
  expect(parseGradient("linear-gradient(0, red, blue)")?.angle).toBe(0);
  expect(parseGradient("linear-gradient(90deg, red 50%, blue 20%)")!.stops.map((s) => s.position)).toEqual([50, 50]);
  expect(parseGradient("linear-gradient(90deg, red 40%, lime, blue 10%)")!.stops.map((s) => s.position)).toEqual([40, 40, 40]);
  expect(parseGradient("linear-gradient(90deg, red -20%, blue)")).toBeUndefined();
  expect(parseGradient("linear-gradient(90deg, red, blue 120%)")).toBeUndefined();
});
