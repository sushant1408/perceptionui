import { expect, test } from "vitest";
import { channelsOf, FORMATS, formatColor, fromChannels, type Hsva, parseColor, sameColor, toOklch } from "./color";

const hex = (text: string) => formatColor(parseColor(text)!, "hex");

test("hex round-trips exactly through every format", () => {
  for (const start of ["#3b82f6", "#89b307", "#000000", "#ffffff", "#3b82f680"]) {
    for (const format of FORMATS) {
      const written = formatColor(parseColor(start)!, format);
      expect(hex(written), `${start} via ${format}: ${written}`).toBe(start);
    }
  }
});

test("hex is lowercase, 8 digits only below full opacity", () => {
  expect(hex("#ABC")).toBe("#aabbcc");
  expect(hex("#3B82F6")).toBe("#3b82f6");
  expect(hex("rgb(59 130 246 / 0.5)")).toBe("#3b82f680");
});

test("oklch is written to 4, 5 and 2 places, enough to bring any hex back", () => {
  const written = formatColor(parseColor("#89b307")!, "oklch");
  expect(written).toMatch(/^oklch\(0\.\d{1,4} 0\.\d{1,5} \d{1,3}(\.\d{1,2})?\)$/);
  expect(written.startsWith("oklch(0.71")).toBe(true);
  for (let i = 0; i < 2000; i++) {
    const start = `#${Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0")}`;
    expect(hex(formatColor(parseColor(start)!, "oklch")), start).toBe(start);
  }
  // 0x80 is 128/255; 3 places keep the 8-digit hex exact.
  expect(formatColor(parseColor("#3b82f680")!, "oklch")).toMatch(/ \/ 0\.502\)$/);
  expect(hex(formatColor(parseColor("#3b82f680")!, "oklch"))).toBe("#3b82f680");
  expect(hex(formatColor(parseColor("#05efff")!, "oklch"))).toBe("#05efff");
});

test("every CSS color syntax parses", () => {
  for (const text of [
    "rebeccapurple",
    "rgb(255 0 0)",
    "rgba(255, 0, 0, 0.5)",
    "hsl(210 50% 40%)",
    "hwb(210 10% 20%)",
    "lab(50% 40 -20)",
    "lch(50% 40 300)",
    "oklab(0.6 0.1 -0.1)",
    "oklch(0.7 0.15 120)",
    "color(display-p3 1 0 0)",
    "  #fff  ",
  ]) {
    expect(parseColor(text), text).toBeDefined();
  }
  for (const junk of ["", "not a color", "#12", "rgb(", "linear-gradient(red, blue)"]) {
    expect(parseColor(junk), junk).toBeUndefined();
  }
});

test("a gray keeps the previous hue, black the previous saturation", () => {
  const previous: Hsva = { h: 210, s: 0.7, v: 0.8, alpha: 1 };
  expect(parseColor("#808080", previous)!.h).toBe(210);
  expect(parseColor("#ffffff", previous)!.h).toBe(210);
  const black = parseColor("#000000", previous)!;
  expect(black.h).toBe(210);
  expect(black.s).toBe(0.7);
  expect(black.v).toBe(0);
});

test("colors outside sRGB lose chroma, not lightness or hue", () => {
  const color = parseColor("oklch(0.7 0.4 145)")!;
  const o = toOklch(color);
  expect(o.l).toBeCloseTo(0.7, 2);
  expect(o.h).toBeCloseTo(145, 0);
  expect(o.c).toBeGreaterThan(0.18);
  expect(o.c).toBeLessThan(0.25);
});

test("alpha false drops transparency", () => {
  const color = parseColor("#3b82f680")!;
  expect(formatColor(color, "hex", { alpha: false })).toBe("#3b82f6");
  expect(formatColor(color, "rgb", { alpha: false })).toBe("rgb(59, 130, 246)");
  expect(formatColor(color, "oklch", { alpha: false })).not.toContain("/");
});

test("sameColor compares as 8-digit hex", () => {
  expect(sameColor(parseColor("#3b82f6")!, parseColor("rgb(59 130 246)")!)).toBe(true);
  expect(sameColor(parseColor("#3b82f6")!, parseColor("#3b82f680")!)).toBe(false);
});

test("channels read the color in each format", () => {
  const blue = parseColor("#3b82f6")!;
  expect(channelsOf(blue, "hex")).toEqual([59, 130, 246]);
  expect(channelsOf(blue, "rgb")).toEqual([59, 130, 246]);
  const [h, s, l] = channelsOf(blue, "hsl");
  expect(Math.round(h)).toBe(217);
  expect(s).toBeCloseTo(91.2, 0);
  expect(l).toBeCloseTo(59.8, 0);
  const [L, C, H] = channelsOf(blue, "oklch");
  expect(L).toBeCloseTo(0.623, 2);
  expect(C).toBeCloseTo(0.188, 2);
  expect(H).toBeCloseTo(259.8, 0);
});

test("channels write back a color, keeping the hue on grays", () => {
  const previous = parseColor("#3b82f6")!;
  expect(formatColor(fromChannels([255, 0, 0], 1, "rgb", previous)!, "hex")).toBe("#ff0000");
  expect(formatColor(fromChannels([120, 100, 50], 0.5, "hsl", previous)!, "hex")).toBe("#00ff0080");
  expect(fromChannels([128, 128, 128], 1, "rgb", previous)!.h).toBe(previous.h);
  expect(formatColor(fromChannels([0.623, 0.188, 259.8], 1, "oklch", previous)!, "hex")).toMatch(/^#3[ab]8[12]f[56]$/);
});

test("a gray reports the OKLCH hue of the hue its thumb sits at, not the HSV number", () => {
  const blue = parseColor("#3b82f6")!;
  const gray = parseColor("#808080", blue)!;
  expect(gray.h).toBeCloseTo(blue.h, 1);
  const pure = toOklch(parseColor(`hsl(${blue.h} 100% 50%)`)!).h;
  expect(toOklch(gray).h).toBeCloseTo(pure, 1);
  expect(channelsOf(gray, "oklch")[2]).toBeCloseTo(pure, 0);
  expect(Math.abs(toOklch(gray).h - blue.h)).toBeGreaterThan(20);
});
