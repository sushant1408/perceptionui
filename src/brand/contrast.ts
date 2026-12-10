export type Oklch = { l: number; c: number; h: number };

const OKLCH_PATTERN = /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*[\d.]+%?\s*)?\)$/;

/** Parses `oklch(L C H)` or `oklch(L C H / alpha)`; alpha is ignored. */
export function parseOklch(value: string): Oklch {
  const match = value.trim().match(OKLCH_PATTERN);
  if (!match) throw new Error(`Not an oklch() color: ${value}`);
  return { l: Number(match[1]), c: Number(match[2]), h: Number(match[3]) };
}

/** OKLCH to gamma-encoded sRGB channels, each clamped to 0–1 (Björn Ottosson's OKLab matrices). */
export function oklchToSrgb(l: number, c: number, h: number): [number, number, number] {
  const hue = (h * Math.PI) / 180;
  const a = c * Math.cos(hue);
  const b = c * Math.sin(hue);

  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;

  const linear = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];

  return linear.map((v) => {
    const clamped = Math.min(1, Math.max(0, v));
    return clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
  }) as [number, number, number];
}

function luminanceOfSrgb(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function relativeLuminance({ l, c, h }: Oklch): number {
  return luminanceOfSrgb(oklchToSrgb(l, c, h));
}

function ratio(a: number, b: number): number {
  const [hi, lo] = [a, b].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** WCAG 2 contrast ratio between two colors, 1–21. */
export function contrastRatio(a: Oklch, b: Oklch): number {
  return ratio(relativeLuminance(a), relativeLuminance(b));
}

/**
 * Contrast of `fg` on a translucent `overlay` (at `alpha`, 0–1) laid over `ground`,
 * blended in gamma-encoded sRGB the way browsers composite, e.g. `bg-primary/10`.
 */
export function contrastOver(fg: Oklch, overlay: Oklch, alpha: number, ground: Oklch): number {
  const top = oklchToSrgb(overlay.l, overlay.c, overlay.h);
  const bottom = oklchToSrgb(ground.l, ground.c, ground.h);
  const blended = top.map((v, i) => alpha * v + (1 - alpha) * bottom[i]) as [number, number, number];
  return ratio(relativeLuminance(fg), luminanceOfSrgb(blended));
}
