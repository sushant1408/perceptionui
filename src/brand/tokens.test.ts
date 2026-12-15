import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { contrastOver, contrastRatio, parseOklch, type Oklch } from "@/brand/contrast";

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
  // A token may point at a scale step or at another token in the same block.
  const value = (raw: string): string => {
    const ref = raw.match(/^var\(--([\w-]+)\)$/);
    return ref && block[ref[1]] ? value(block[ref[1]]) : resolve(raw);
  };
  return Object.fromEntries(
    Object.entries(block)
      .filter(([, raw]) => !raw.includes("var(--font"))
      .map(([name, raw]) => [name, parseOklch(value(raw))]),
  );
}

test("contrastOver blends the overlay onto the ground before measuring", () => {
  const ink = parseOklch("oklch(0.2 0 0)");
  const white = parseOklch("oklch(1 0 0)");
  const black = parseOklch("oklch(0 0 0)");
  expect(contrastOver(ink, black, 0, white)).toBeCloseTo(contrastRatio(ink, white), 5);
  expect(contrastOver(ink, black, 1, white)).toBeCloseTo(contrastRatio(ink, black), 5);
  // Half black over white is sRGB 0.5 gray, relative luminance ~0.214.
  expect(contrastOver(white, black, 0.5, white)).toBeCloseTo(1.05 / (0.2140 + 0.05), 2);
});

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

const SHADCN = [
  "background", "foreground", "card", "card-foreground", "popover", "popover-foreground",
  "primary", "primary-foreground", "secondary", "secondary-foreground", "muted",
  "muted-foreground", "accent", "accent-foreground", "destructive", "border", "input", "ring",
  "sidebar", "sidebar-foreground", "sidebar-primary", "sidebar-primary-foreground",
  "sidebar-accent", "sidebar-accent-foreground", "sidebar-border", "sidebar-ring",
];
const EXTRAS = ["primary-hover", "brand", "brand-tint", "subtle", "logo-front", "logo-back"];
const RETIRED = [
  "bg", "surface", "raised", "fg", "on-accent", "accent-fg", "accent-tint", "accent-hover", "focus",
];

describe.each(["dark", "light"] as const)("%s theme", (theme) => {
  const t = roles(theme);

  test("defines every shadcn and PerceptionUI token", () => {
    for (const name of [...SHADCN, ...EXTRAS]) expect(t[name], name).toBeDefined();
  });

  test("retired role names are gone", () => {
    for (const name of RETIRED) expect(t[name], name).toBeUndefined();
  });

  test("body text reaches AAA", () => {
    for (const ground of ["background", "card", "popover", "secondary", "accent"]) {
      expect(contrastRatio(t.foreground, t[ground]), ground).toBeGreaterThanOrEqual(7);
    }
  });

  test("muted text passes AA on every surface", () => {
    for (const ground of ["background", "card", "popover", "muted", "accent"]) {
      expect(contrastRatio(t["muted-foreground"], t[ground]), ground).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("button label passes at rest and on hover", () => {
    expect(contrastRatio(t["primary-foreground"], t.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t["primary-foreground"], t["primary-hover"])).toBeGreaterThanOrEqual(4.5);
  });

  test("brand and destructive text pass AA", () => {
    expect(contrastRatio(t.brand, t.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t.brand, t["brand-tint"])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t.destructive, t.background)).toBeGreaterThanOrEqual(4.5);
  });

  test("destructive text passes AA on the card, where a destructive alert puts it", () => {
    expect(contrastRatio(t.destructive, t.card)).toBeGreaterThanOrEqual(4.5);
  });

  test("hover and selected surfaces stand out from what they sit on", () => {
    // Fumadocs paints the keyboard-selected search result and menu hovers with accent
    // inside popovers, so accent must differ visibly from every surface it lands on.
    for (const fill of ["accent", "secondary"]) {
      for (const ground of ["background", "card", "popover"]) {
        expect(contrastRatio(t[fill], t[ground]), `${fill} on ${ground}`).toBeGreaterThanOrEqual(1.15);
      }
    }
  });

  test("brand text passes AA on muted and on the active docs sidebar row", () => {
    expect(contrastRatio(t.brand, t.muted)).toBeGreaterThanOrEqual(4.5);
    // The current page's link: brand text on brand at 10% over the sidebar.
    expect(contrastOver(t.brand, t.brand, 0.1, t.sidebar)).toBeGreaterThanOrEqual(4.5);
  });

  test("logo layers separate", () => {
    expect(contrastRatio(t["logo-front"], t["logo-back"])).toBeGreaterThanOrEqual(3);
  });
});

test("Tailwind exposes every token as a color", () => {
  const inline = declarations(/@theme inline/);
  for (const name of [...SHADCN, ...EXTRAS]) {
    expect(inline[`color-${name}`], name).toBe(`var(--${name})`);
  }
});

test("no hex colors in globals.css", () => {
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
});

test("both scales have 11 steps and keep hue 125", () => {
  expect(scaleValues()).toHaveLength(22);
  for (const value of scaleValues()) expect(parseOklch(value).h).toBe(125);
});

test.each(["dark", "light"] as const)(
  "the %s focus ring is visible on every surface (3:1) without shouting (at most 4.5:1)",
  (theme) => {
    const block =
      theme === "dark" ? declarations(/:root,\s*\[data-theme="dark"\]/) : declarations(/\[data-theme="light"\]/);
    const t = roles(theme);
    for (const name of ["ring", "sidebar-ring"]) {
      const alpha = Number(block[name].match(/\/\s*([\d.]+)\)$/)?.[1]);
      expect(alpha, name).toBeGreaterThan(0);
      for (const surface of ["background", "card", "popover"]) {
        const ratio = contrastOver(t[surface], t[name], alpha, t[surface]);
        expect(ratio, `${name} on ${surface}`).toBeGreaterThanOrEqual(3);
        expect(ratio, `${name} on ${surface}`).toBeLessThanOrEqual(4.5);
      }
    }
  },
);
