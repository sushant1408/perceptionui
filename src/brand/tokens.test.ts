import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { contrastRatio, parseOklch, type Oklch } from "@/brand/contrast";

const css = readFileSync("src/app/globals.css", "utf8");

/** Declarations (`--name: value`) inside the first block whose selector matches. */
function declarations(selector: RegExp): Record<string, string> {
  const match = css.match(new RegExp(`${selector.source}\\s*\\{([^}]*)\\}`));
  if (!match) throw new Error(`No block for ${selector}`);
  return Object.fromEntries(
    [...match[1].matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]),
  );
}

const scale = declarations(/@theme/);

function scaleValues(): string[] {
  return Object.entries(scale)
    .filter(([name]) => /^color-(acid|neutral)-\d+$/.test(name))
    .map(([, value]) => value);
}

function resolve(value: string): string {
  const ref = value.match(/^var\(--([\w-]+)\)$/);
  if (!ref) return value;
  const target = scale[ref[1]];
  if (!target) throw new Error(`Unresolved ${value}`);
  return target;
}

function roles(theme: "dark" | "light"): Record<string, Oklch> {
  const block =
    theme === "dark"
      ? declarations(/:root,\s*\[data-theme="dark"\]/)
      : declarations(/\[data-theme="light"\]/);
  return Object.fromEntries(
    Object.entries(block)
      .filter(([, value]) => !value.includes("var(--font"))
      .map(([name, value]) => [name, parseOklch(resolve(value))]),
  );
}

test("contrastRatio matches known pairs", () => {
  expect(contrastRatio(parseOklch("oklch(1 0 0)"), parseOklch("oklch(0 0 0)"))).toBeCloseTo(21, 0);
  expect(
    contrastRatio(parseOklch("oklch(0.9 0.224 125)"), parseOklch("oklch(0.165 0.005 125)")),
  ).toBeCloseTo(14.95, 1);
});

test("parseOklch ignores alpha and rejects other formats", () => {
  expect(parseOklch("oklch(1 0 0 / 0.09)")).toEqual({ l: 1, c: 0, h: 0 });
  expect(() => parseOklch("#ffffff")).toThrow();
});

describe.each(["dark", "light"] as const)("%s theme", (theme) => {
  const t = roles(theme);

  test("defines every role", () => {
    for (const role of [
      "bg", "surface", "raised", "border", "fg", "muted", "subtle", "accent", "accent-hover",
      "on-accent", "accent-fg", "accent-tint", "focus", "logo-front", "logo-back",
    ]) {
      expect(t[role], role).toBeDefined();
    }
  });

  test("text pairs pass WCAG AA", () => {
    expect(contrastRatio(t.fg, t.bg)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(t.muted, t.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t["accent-fg"], t.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t["on-accent"], t.accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t["accent-fg"], t["accent-tint"])).toBeGreaterThanOrEqual(4.5);
  });

  test("button label stays readable on hover", () => {
    expect(contrastRatio(t["on-accent"], t["accent-hover"])).toBeGreaterThanOrEqual(4.5);
  });

  test.each(["surface", "raised"])("text stays readable on %s", (ground) => {
    expect(contrastRatio(t.fg, t[ground])).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(t.muted, t[ground])).toBeGreaterThanOrEqual(4.5);
  });

  test("logo layers separate", () => {
    expect(contrastRatio(t["logo-front"], t["logo-back"])).toBeGreaterThanOrEqual(3);
  });
});

test("no hex colors in globals.css", () => {
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
});

test("both scales have 11 steps and keep hue 125", () => {
  expect(scaleValues()).toHaveLength(22);
  for (const value of scaleValues()) expect(parseOklch(value).h).toBe(125);
});
