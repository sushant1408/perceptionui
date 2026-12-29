import { fade } from "./kit/fade";
import { percent } from "./kit/percent";
import { svgUrl } from "./kit/svg-url";
import { Grain, StaticLayer } from "./kit/static-layer";

export interface BrushedBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the metal: any CSS color. @defaultValue "color-mix(in oklab, var(--foreground) 15%, var(--background))" */
  color?: string;
  /** The color of the light on it. @defaultValue "white" */
  shineColor?: string;
  /** How bright the light is, from 0 to 1. @defaultValue 0.34 */
  shine?: number;
  /** Which way the bands of light lean, in degrees, from -80 to 80. @defaultValue 24 */
  angle?: number;
  /** Where the brightest band sits across the area, from 0 (left) to 1 (right). @defaultValue 0.84 */
  originX?: number;
  /** How deep the brush marks are, from 0 to 1. @defaultValue 0.4 */
  brush?: number;
  /** How long the marks run before they repeat, in pixels, from 300 to 2400. @defaultValue 1200 */
  brushLength?: number;
  /** Whether it is mirrored left to right. @defaultValue false */
  flipX?: boolean;
  /** How much film grain covers it, from 0 to 1. At 0 it is smooth. @defaultValue 0 */
  grain?: number;
  /** The size of a grain, as a multiple of its natural size, from 0.5 to 4. @defaultValue 1 */
  grainSize?: number;
}

export const BRUSHED_BACKGROUND_DEFAULTS = {
  color: "color-mix(in oklab, var(--foreground) 15%, var(--background))",
  shineColor: "white",
  shine: 0.34,
  angle: 24,
  originX: 0.84,
  brush: 0.4,
  brushLength: 1200,
  flipX: false,
  grain: 0,
  grainSize: 1,
} as const;

const MARKS = svgUrl(
  1200,
  300,
  "<filter id='b' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='.004 .8' numOctaves='2' seed='4' stitchTiles='stitch'/><feColorMatrix values='1.4 0 0 0 -.2 1.4 0 0 0 -.2 1.4 0 0 0 -.2 0 0 0 0 1'/></filter><rect width='1200' height='300' filter='url(#b)'/>",
);

/** A sheet of brushed metal catching the light, behind content. */
export function BrushedBackground({
  className,
  color = BRUSHED_BACKGROUND_DEFAULTS.color,
  shineColor = BRUSHED_BACKGROUND_DEFAULTS.shineColor,
  shine = BRUSHED_BACKGROUND_DEFAULTS.shine,
  angle = BRUSHED_BACKGROUND_DEFAULTS.angle,
  originX = BRUSHED_BACKGROUND_DEFAULTS.originX,
  brush = BRUSHED_BACKGROUND_DEFAULTS.brush,
  brushLength = BRUSHED_BACKGROUND_DEFAULTS.brushLength,
  flipX = BRUSHED_BACKGROUND_DEFAULTS.flipX,
  grain = BRUSHED_BACKGROUND_DEFAULTS.grain,
  grainSize = BRUSHED_BACKGROUND_DEFAULTS.grainSize,
}: BrushedBackgroundProps) {
  const at = (offset: number) => percent(originX + offset);
  const light = (share: number) => fade(shineColor, shine * share);
  const bands = [`${light(0.1)} ${at(-0.75)}`, `${light(0.42)} ${at(-0.52)}`, `${light(0.04)} ${at(-0.3)}`, `${light(0.3)} ${at(-0.12)}`, `${light(1)} ${at(0)}`, `${light(0.3)} ${at(0.1)}`, `${light(0)} ${at(0.28)}`, `${light(0.5)} ${at(0.46)}`, `${light(0.08)} ${at(0.7)}`];
  return (
    <StaticLayer slot="brushed-background" className={className} background={color} flipX={flipX}>
      <div className="absolute inset-0" style={{ background: `linear-gradient(${90 + angle}deg in oklab, ${bands.join(", ")})` }} />
      <div className="absolute inset-0 mix-blend-overlay" style={{ backgroundImage: MARKS, backgroundSize: `${brushLength}px 300px`, opacity: brush }} />
      <Grain amount={grain} size={grainSize} />
    </StaticLayer>
  );
}
