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
  return parsed ? fromCulori(parsed, previous) : undefined;
}

function fromCulori(parsed: NonNullable<ReturnType<typeof parse>>, previous?: Hsva): Hsva {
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

/**
 * The color in OKLCH. A gray has no hue of its own, so it reports the OKLCH hue of the full color its thumb
 * sits at: HSV and OKLCH number hues differently (blue is 217 in one and 260 in the other).
 */
export function toOklch(color: Hsva): Oklch {
  const o = toOklchColor(rgbOf(color));
  const h = o.c > EPSILON && Number.isFinite(o.h) ? (o.h as number) : (toOklchColor(rgbOf({ h: color.h, s: 1, v: 1, alpha: 1 })).h ?? 0);
  return { l: o.l, c: o.c, h, alpha: color.alpha };
}

const toHsl = converter("hsl");

/**
 * The color's channels in `format`, alpha aside: R G B from 0 to 255 for hex and rgb, H S L with S and L from
 * 0 to 100 for hsl, and L C H for oklch. A gray reports the hue its thumb sits at.
 */
export function channelsOf(color: Hsva, format: Format): number[] {
  const rgb = rgbOf(color);
  if (format === "hex" || format === "rgb") return [rgb.r, rgb.g, rgb.b].map((n) => Math.round(clamp(n) * 255));
  if (format === "hsl") {
    const hsl = toHsl(rgb);
    const s = hsl.s ?? 0;
    return [s > EPSILON && Number.isFinite(hsl.h) ? (hsl.h as number) : color.h, s * 100, hsl.l * 100].map((n) => round(n, 1));
  }
  const o = toOklch(color);
  return [round(o.l, 3), round(o.c, 3), round(o.h, 1)];
}

/** The color those channels describe, with `alpha` from 0 to 1, or undefined when they don't make one. */
export function fromChannels(values: number[], alpha: number, format: Format, previous?: Hsva): Hsva | undefined {
  const [a, b, c] = values;
  const text =
    format === "hsl"
      ? `hsl(${a} ${b}% ${c}% / ${alpha})`
      : format === "oklch"
        ? `oklch(${a} ${b} ${c} / ${alpha})`
        : `rgb(${a} ${b} ${c} / ${alpha})`;
  return parseColor(text, previous);
}

/** True when both colors write the same 8-digit hex. */
export const sameColor = (a: Hsva, b: Hsva) => formatHex8(rgbOf(a)) === formatHex8(rgbOf(b));

/* Gradients */

export type GradientType = "linear" | "radial" | "conic";
/** One color stop: `position` runs 0 to 100. Ids are numbers given in order, so server and browser agree. */
export type GradientStop = { id: number; color: Hsva; position: number };
export type Gradient = { type: GradientType; angle: number; stops: GradientStop[] };

export const MIN_STOPS = 2;
export const MAX_STOPS = 5;

const GRADIENT = /^(linear|radial|conic)-gradient\(([\s\S]*)\)$/;

/** True for a CSS gradient string, false for a color. */
export const isGradient = (text: string) => /^\s*(repeating-)?(linear|radial|conic)-gradient\(/.test(text);

const byPosition = (stops: GradientStop[]) => [...stops].sort((a, b) => a.position - b.position);

/** The gradient as CSS, its stops in `format` and in position order, always blended in OKLCH. */
export function formatGradient(g: Gradient, format: Format, options?: { alpha?: boolean }): string {
  const stops = byPosition(g.stops)
    .map((stop) => `${formatColor(stop.color, format, options)} ${Math.round(stop.position)}%`)
    .join(", ");
  const angle = Math.round(g.angle);
  if (g.type === "radial") return `radial-gradient(circle in oklch, ${stops})`;
  if (g.type === "conic") return `conic-gradient(from ${angle}deg in oklch, ${stops})`;
  return `linear-gradient(${angle}deg in oklch, ${stops})`;
}

/** Splits at commas outside parentheses. Undefined when the parentheses don't balance. */
function splitTopLevel(text: string, separator: RegExp): string[] | undefined {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const char of text) {
    if (char === "(") depth++;
    if (char === ")") depth--;
    if (depth < 0) return undefined;
    if (depth === 0 && separator.test(char)) {
      if (current.trim()) parts.push(current.trim());
      current = "";
    } else current += char;
  }
  if (depth !== 0) return undefined;
  if (current.trim()) parts.push(current.trim());
  return parts;
}

const SIDES: Record<string, number> = {
  top: 0,
  "top right": 45,
  right: 90,
  "bottom right": 135,
  bottom: 180,
  "bottom left": 225,
  left: 270,
  "top left": 315,
};

/** An angle in deg, turn, rad or grad, in degrees. */
function readAngle(text: string): number | undefined {
  // CSS lets a zero angle drop its unit.
  if (text.trim() === "0") return 0;
  const match = /^(-?[\d.]+)(deg|turn|rad|grad)$/.exec(text.trim());
  if (!match) return undefined;
  const n = Number(match[1]);
  const degrees = { deg: n, turn: n * 360, rad: (n * 180) / Math.PI, grad: n * 0.9 }[match[2] as "deg"];
  return ((degrees % 360) + 360) % 360;
}

/** The prelude before the stops: the angle, or undefined when it holds something the picker can't keep. */
function readPrelude(type: GradientType, prelude: string): number | undefined {
  const words = prelude.replace(/\bin\s+[a-z-]+(\s+(shorter|longer|increasing|decreasing)\s+hue)?/, "").trim();
  if (type === "radial") return /^(circle|ellipse)?$/.test(words) ? 90 : undefined;
  if (type === "conic") {
    if (!words) return 0;
    const from = /^from\s+(\S+)$/.exec(words);
    return from ? readAngle(from[1]) : undefined;
  }
  if (!words) return 180;
  const to = /^to\s+(.+)$/.exec(words);
  if (to) {
    const sides = to[1].split(/\s+/).sort((a, b) => (["top", "bottom"].includes(a) ? -1 : ["top", "bottom"].includes(b) ? 1 : 0));
    return SIDES[sides.join(" ")];
  }
  return readAngle(words);
}

/**
 * A CSS gradient the picker can hold, or undefined: linear, radial (circle or ellipse, no position or size) or
 * conic (no position), 2 to 5 stops, each a color with at most one percentage from 0 to 100%. Missing positions
 * are spread evenly and out-of-order ones move up to the one before, as CSS does.
 */
export function parseGradient(text: string): Gradient | undefined {
  const match = GRADIENT.exec(text.trim());
  if (!match) return undefined;
  const type = match[1] as GradientType;
  const args = splitTopLevel(match[2], /,/);
  if (!args || args.length < 2) return undefined;

  let angle = type === "linear" ? 180 : type === "conic" ? 0 : 90;
  const first = args[0];
  if (!readStop(first)) {
    const read = readPrelude(type, first);
    if (read === undefined) return undefined;
    angle = read;
    args.shift();
  }
  if (args.length < MIN_STOPS || args.length > MAX_STOPS) return undefined;

  const read = args.map(readStop);
  if (read.some((stop) => !stop)) return undefined;
  const positions = read.map((stop) => stop!.position);
  // The picker holds positions from 0 to 100%. Clamping one would change the gradient, so it's refused.
  if (positions.some((position) => position !== undefined && (position < 0 || position > 100))) return undefined;
  // As CSS draws it: a position before an earlier one moves up to it.
  let furthest = 0;
  for (let i = 0; i < positions.length; i++) {
    if (positions[i] === undefined) continue;
    furthest = Math.max(furthest, positions[i]!);
    positions[i] = furthest;
  }
  if (positions[0] === undefined) positions[0] = 0;
  if (positions[positions.length - 1] === undefined) positions[positions.length - 1] = 100;
  for (let i = 1; i < positions.length - 1; i++) {
    if (positions[i] !== undefined) continue;
    let j = i;
    while (positions[j] === undefined) j++;
    const from = positions[i - 1]!;
    const to = positions[j]!;
    for (let k = i; k < j; k++) positions[k] = from + ((to - from) * (k - i + 1)) / (j - i + 1);
  }
  return {
    type,
    angle,
    stops: read.map((stop, id) => ({ id, color: stop!.color, position: positions[id]! })),
  };
}

/** One stop: a color and at most one percentage. */
function readStop(text: string): { color: Hsva; position?: number } | undefined {
  const words = splitTopLevel(text, /\s/);
  if (!words?.length) return undefined;
  const last = words[words.length - 1];
  const percent = /^(-?[\d.]+)%$/.exec(last);
  const colorWords = percent ? words.slice(0, -1) : words;
  // A second position (`red 10% 20%`), a length (`red 40px`) or a bare hint (`30%`) is more than the picker holds.
  if (!colorWords.length || colorWords.some((word) => /^-?[\d.]+[a-z%]*$/.test(word))) return undefined;
  const color = parseColor(colorWords.join(" "));
  if (!color) return undefined;
  return { color, position: percent ? Number(percent[1]) : undefined };
}

/** The color the gradient has at `position`, blended in OKLCH along the shorter hue, as browsers draw it. */
export function colorAt(g: Gradient, position: number): Hsva {
  const stops = byPosition(g.stops);
  if (position <= stops[0].position) return { ...stops[0].color };
  const last = stops[stops.length - 1];
  if (position >= last.position) return { ...last.color };
  const i = stops.findIndex((stop) => stop.position >= position);
  const [a, b] = [stops[i - 1], stops[i]];
  const t = b.position === a.position ? 0 : (position - a.position) / (b.position - a.position);
  const oa = toOklch(a.color);
  const ob = toOklch(b.color);
  // A gray has no hue of its own: it takes its neighbor's, so black to blue stays blue.
  const ha = oa.c > EPSILON ? oa.h : ob.h;
  const hb = ob.c > EPSILON ? ob.h : ha;
  const mix = (x: number, y: number) => x + (y - x) * t;
  // Browsers blend premultiplied: a see-through stop lends its opacity, not its color, so red to transparent
  // stays red as it fades instead of darkening.
  const alpha = mix(a.color.alpha, b.color.alpha);
  const weighted = (x: number, y: number) => (alpha > 0 ? mix(x * a.color.alpha, y * b.color.alpha) / alpha : mix(x, y));
  // A fully clear stop has no hue to give either.
  const hueA = a.color.alpha > 0 ? ha : hb;
  const hueB = b.color.alpha > 0 ? hb : hueA;
  const dhue = ((((hueB - hueA) % 360) + 540) % 360) - 180;
  return fromCulori({ mode: "oklch", l: weighted(oa.l, ob.l), c: weighted(oa.c, ob.c), h: hueA + dhue * t, alpha }, a.color);
}

/** The first Gradient tab: the color at 0% to a lighter shade at 100%, or a darker one when it's light. */
export function seedGradient(color: Hsva): Gradient {
  const o = toOklch(color);
  const l = o.l > 0.75 ? o.l - 0.3 : Math.min(0.95, o.l + 0.22);
  const shade = fromCulori({ mode: "oklch", l, c: o.c * 0.7, h: o.h, alpha: color.alpha }, color);
  return {
    type: "linear",
    angle: 90,
    stops: [
      { id: 0, color: { ...color }, position: 0 },
      { id: 1, color: shade, position: 100 },
    ],
  };
}

/** A new stop in the middle of the widest gap, with the color the gradient has there. */
export function stopInWidestGap(g: Gradient): GradientStop {
  const stops = byPosition(g.stops);
  let from = stops[0].position;
  let to = stops[1].position;
  for (let i = 2; i < stops.length; i++) {
    if (stops[i].position - stops[i - 1].position > to - from) [from, to] = [stops[i - 1].position, stops[i].position];
  }
  const position = (from + to) / 2;
  const id = Math.max(...g.stops.map((stop) => stop.id)) + 1;
  return { id, color: colorAt(g, position), position };
}

/** The gradient with one more stop; unchanged at `MAX_STOPS`. */
export const withStop = (g: Gradient, stop: GradientStop): Gradient =>
  g.stops.length >= MAX_STOPS ? g : { ...g, stops: [...g.stops, stop] };

/** The gradient without a stop; unchanged at `MIN_STOPS`. */
export const withoutStop = (g: Gradient, id: number): Gradient =>
  g.stops.length <= MIN_STOPS ? g : { ...g, stops: g.stops.filter((stop) => stop.id !== id) };
