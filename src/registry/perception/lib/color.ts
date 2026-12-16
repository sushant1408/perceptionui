// Color math for the Color Picker: parsing every CSS color syntax, the four formats it writes, and gradients.
// culori is imported from "culori/fn" with only these color spaces registered, so the rest isn't bundled.
import {
  clampChroma,
  converter,
  formatHex,
  formatHex8,
  formatHsl,
  formatRgb,
  modeHsl,
  modeHsv,
  modeHwb,
  modeLab,
  modeLch,
  modeOklab,
  modeOklch,
  modeP3,
  modeRgb,
  parse,
  // Named `useMode` by culori; renamed so the React hooks lint rule doesn't mistake it for a hook.
  useMode as registerMode,
} from "culori/fn";

registerMode(modeRgb);
registerMode(modeHsl);
registerMode(modeHsv);
registerMode(modeHwb);
registerMode(modeLab);
registerMode(modeLch);
registerMode(modeOklab);
registerMode(modeOklch);
registerMode(modeP3);

const toRgb = converter("rgb");
const toHsv = converter("hsv");
const toOklchColor = converter("oklch");

/** The formats the picker writes. */
export type Format = "hex" | "rgb" | "hsl" | "oklch";
export const FORMATS: readonly Format[] = ["hex", "rgb", "hsl", "oklch"];

/** Where the picker's thumbs sit: hue 0 to 360, saturation, value and alpha 0 to 1. */
export type Hsva = { h: number; s: number; v: number; alpha: number };
/** A color in OKLCH: lightness 0 to 1, chroma from 0, hue 0 to 360, alpha 0 to 1. */
export type Oklch = { l: number; c: number; h: number; alpha: number };

const EPSILON = 0.0001;
const round = (n: number, digits: number) => Number(n.toFixed(digits));

function rgbOf({ h, s, v, alpha }: Hsva) {
  const rgb = toRgb({ mode: "hsv", h, s, v });
  return { mode: "rgb" as const, r: rgb.r, g: rgb.g, b: rgb.b, alpha };
}

// Written colors overshoot sRGB by a rounding error at most; under half a step of 255 is rounding, not color.
const ROUNDING = 0.5 / 255;

/** The color in sRGB: a rounding overshoot is clipped; a color truly outside loses chroma, keeping L and H. */
function insideSrgb(color: NonNullable<ReturnType<typeof parse>>) {
  const rgb = toRgb(color);
  const near = [rgb.r, rgb.g, rgb.b].every((n) => n > -ROUNDING && n < 1 + ROUNDING);
  if (near) return { ...rgb, r: clamp(rgb.r), g: clamp(rgb.g), b: clamp(rgb.b) };
  return toRgb(clampChroma(toOklchColor(color), "oklch"));
}
const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Any CSS color as HSVA, or undefined when it isn't one. Colors outside sRGB lose chroma, keeping lightness
 * and hue. A gray keeps `previous`'s hue, and black keeps its saturation, so the thumbs don't jump.
 */
export function parseColor(text: string, previous?: Hsva): Hsva | undefined {
  const parsed = parse(text.trim());
  if (!parsed) return undefined;
  const hsv = toHsv(insideSrgb(parsed));
  const s = hsv.s ?? 0;
  const v = hsv.v ?? 0;
  const gray = s < EPSILON || !Number.isFinite(hsv.h);
  return {
    h: gray ? (previous?.h ?? 0) : (hsv.h as number),
    s: v < EPSILON && previous ? previous.s : s,
    v,
    alpha: parsed.alpha ?? 1,
  };
}

/** The color as CSS in `format`. Hex is lowercase, 8 digits only below full opacity; `alpha: false` drops it. */
export function formatColor(color: Hsva, format: Format, options?: { alpha?: boolean }): string {
  const alpha = options?.alpha === false ? 1 : color.alpha;
  const rgb = { ...rgbOf(color), alpha };
  if (format === "hex") return alpha < 1 ? formatHex8(rgb) : formatHex(rgb);
  if (format === "rgb") return formatRgb(rgb);
  if (format === "hsl") return formatHsl(rgb);
  const o = toOklch({ ...color, alpha });
  // 4, 5 and 2 places are the fewest that bring every hex back exactly when the text is parsed again.
  return `oklch(${round(o.l, 4)} ${round(o.c, 5)} ${round(o.h, 2)}${alpha < 1 ? ` / ${round(alpha, 3)}` : ""})`;
}

/** The color in OKLCH. A gray reports the hue its thumb sits at. */
export function toOklch(color: Hsva): Oklch {
  const o = toOklchColor(rgbOf(color));
  const h = o.c > EPSILON && Number.isFinite(o.h) ? (o.h as number) : color.h;
  return { l: o.l, c: o.c, h, alpha: color.alpha };
}

/** True when both colors write the same 8-digit hex. */
export const sameColor = (a: Hsva, b: Hsva) => formatHex8(rgbOf(a)) === formatHex8(rgbOf(b));
