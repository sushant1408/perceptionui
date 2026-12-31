import { fade } from "./kit/fade";
import { falloff } from "./kit/falloff";
import { percent } from "./kit/percent";
import { Grain, StaticLayer } from "./kit/static-layer";

/** One pool of color. Every number is a percentage of the area, so a gradient fits a hero and a card alike. */
export interface GradientPool {
  /** The color: any CSS color. */
  color: string;
  /** How far across its center is. 0 is the left edge and 100 the right, and it can sit outside them. */
  x: number;
  /** How far down its center is. 0 is the top edge and 100 the bottom, and it can sit outside them. */
  y: number;
  /** How far it reaches to each side. */
  width: number;
  /** How far it reaches up and down. */
  height: number;
  /** How strong it is at its center, from 0 to 100. 100 if you leave it out. */
  strength?: number;
}

export interface GradientBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The pools of color, from back to front. Design them in the generator, or write your own. @defaultValue four pools from the right */
  pools?: readonly GradientPool[];
  /** A CSS gradient to draw in place of the pools, like `linear-gradient(135deg in oklab, #0b3d5c, #f3c98b)`. `softness` doesn't touch it. */
  gradient?: string;
  /** The color behind it, which the drawing fades into. Match the surface it sits on, like `var(--card)` in a card. @defaultValue "var(--background)" */
  backgroundColor?: string;
  /** How gradually each pool fades out, from 0.1 to 1. Lower keeps more of it solid. @defaultValue 1 */
  softness?: number;
  /** How much film grain covers it, from 0 to 1. At 0 it is smooth. @defaultValue 0.25 */
  grain?: number;
  /** The size of a grain, as a multiple of its natural size, from 0.5 to 4. @defaultValue 1 */
  grainSize?: number;
}

export const GRADIENT_BACKGROUND_DEFAULTS = {
  pools: [
    { color: "#2f9fc9", x: 74, y: -6, width: 72, height: 74 },
    { color: "#52cba0", x: 106, y: 38, width: 48, height: 64 },
    { color: "#f5743a", x: 92, y: 106, width: 66, height: 74 },
    { color: "#f4d06a", x: 76, y: 56, width: 40, height: 54, strength: 90 },
  ] as readonly GradientPool[],
  backgroundColor: "var(--background)",
  softness: 1,
  grain: 0.25,
  grainSize: 1,
} as const;

const paint = ({ color, x, y, width, height, strength = 100 }: GradientPool, softness: number) =>
  `radial-gradient(ellipse ${width}% ${height}% at ${x}% ${y}%, ${falloff(softness).map(([share, at]) => `${fade(color, (share * strength) / 100)} ${percent(at)}`).join(", ")})`;

/** Pools of color you place yourself, or any CSS gradient, behind content. */
export function GradientBackground({
  className,
  pools = GRADIENT_BACKGROUND_DEFAULTS.pools,
  gradient,
  backgroundColor = GRADIENT_BACKGROUND_DEFAULTS.backgroundColor,
  softness = GRADIENT_BACKGROUND_DEFAULTS.softness,
  grain = GRADIENT_BACKGROUND_DEFAULTS.grain,
  grainSize = GRADIENT_BACKGROUND_DEFAULTS.grainSize,
}: GradientBackgroundProps) {
  return (
    <StaticLayer slot="gradient-background" className={className} background={backgroundColor}>
      {/* CSS draws the first image on top, and the pools are listed from the back. */}
      <div className="absolute inset-0" style={{ background: gradient ?? pools.map((pool) => paint(pool, softness)).reverse().join(", ") }} />
      <Grain amount={grain} size={grainSize} />
    </StaticLayer>
  );
}
