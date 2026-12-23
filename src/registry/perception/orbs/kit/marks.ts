import type { RGB } from "../../backgrounds/kit/colors";

/** From one color to another, crossing quickly: a slow blend between two strong hues spends most of its time brown. */
export function heat(from: RGB, to: RGB, t: number): RGB {
  const x = Math.min(1, Math.max(0, (t - 0.3) / 0.35));
  const k = x * x * (3 - 2 * x);
  return [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k];
}

/** A line width set for a 260px orb. Small orbs thin out, but never past what a screen can draw. */
export const scaledLine = (px: number, r: number) => Math.max(0.55, px * Math.min(1.4, r / 130));

/** Whether the orb is avatar-sized, below about 64px, where fewer marks read better. */
export const isSmall = (width: number) => width < 90;
