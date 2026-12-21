import type { RGB } from "./colors";

/** An RGB color from `resolveColor` as a CSS rgba() string, for Canvas 2D. */
export const rgba = ([r, g, b]: RGB, a: number) => `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${a})`;
