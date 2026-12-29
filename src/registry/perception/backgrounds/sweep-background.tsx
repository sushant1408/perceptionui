import type { CSSProperties } from "react";
import { mix } from "./kit/mix";
import { percent } from "./kit/percent";
import { Grain, StaticLayer } from "./kit/static-layer";

export interface SweepBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the light: any CSS color. @defaultValue "oklch(0.69 0.198 38)" */
  accentColor?: string;
  /** The color right on the hard edge, the brightest part. @defaultValue "oklch(0.86 0.1 62)" */
  edgeColor?: string;
  /** The color behind it, which the drawing fades into. Match the surface it sits on, like `var(--card)` in a card. @defaultValue "var(--background)" */
  backgroundColor?: string;
  /** Where the point everything turns around sits across the area, from 0 (left) to 1 (right). It can sit outside. @defaultValue 0.64 */
  originX?: number;
  /** Where that point sits down the area, from 0 (top) to 1 (bottom). It can sit outside. @defaultValue 1.04 */
  originY?: number;
  /** Where the hard edge points, in degrees clockwise from straight up. @defaultValue 28 */
  angle?: number;
  /** How far the light turns before it is gone, in degrees, from 30 to 360. @defaultValue 118 */
  spread?: number;
  /** Whether it is mirrored left to right. @defaultValue false */
  flipX?: boolean;
  /** Whether it is upside down. @defaultValue false */
  flipY?: boolean;
  /** How much film grain covers it, from 0 to 1. At 0 it is smooth. @defaultValue 0.35 */
  grain?: number;
  /** The size of a grain, as a multiple of its natural size, from 0.5 to 4. @defaultValue 1 */
  grainSize?: number;
}

export const SWEEP_BACKGROUND_DEFAULTS = {
  accentColor: "oklch(0.69 0.198 38)",
  edgeColor: "oklch(0.86 0.1 62)",
  backgroundColor: "var(--background)",
  originX: 0.64,
  originY: 1.04,
  angle: 28,
  spread: 118,
  flipX: false,
  flipY: false,
  grain: 0.35,
  grainSize: 1,
} as const;

/** One sheet of light turned over, with a hard crease: a conic gradient behind content. */
export function SweepBackground({
  className,
  accentColor = SWEEP_BACKGROUND_DEFAULTS.accentColor,
  edgeColor = SWEEP_BACKGROUND_DEFAULTS.edgeColor,
  backgroundColor = SWEEP_BACKGROUND_DEFAULTS.backgroundColor,
  originX = SWEEP_BACKGROUND_DEFAULTS.originX,
  originY = SWEEP_BACKGROUND_DEFAULTS.originY,
  angle = SWEEP_BACKGROUND_DEFAULTS.angle,
  spread = SWEEP_BACKGROUND_DEFAULTS.spread,
  flipX = SWEEP_BACKGROUND_DEFAULTS.flipX,
  flipY = SWEEP_BACKGROUND_DEFAULTS.flipY,
  grain = SWEEP_BACKGROUND_DEFAULTS.grain,
  grainSize = SWEEP_BACKGROUND_DEFAULTS.grainSize,
}: SweepBackgroundProps) {
  const back = (share: number) => `calc(360deg - var(--open) * ${share})`;
  const light = (share: number) => mix(accentColor, share, backgroundColor);
  const stops = [`${light(0.13)} 0deg`, `${backgroundColor} 50deg`, `${backgroundColor} ${back(1)}`, `${light(0.22)} ${back(0.68)}`, `${light(0.68)} ${back(0.36)}`, `${accentColor} ${back(0.16)}`, `${edgeColor} 359.8deg`, `${light(0.13)} 360deg`];
  return (
    <StaticLayer slot="sweep-background" className={className} background={backgroundColor} flipX={flipX} flipY={flipY}>
      {/* In a card the light narrows, and on a tall phone it lies down under the text, since there is no room beside it. */}
      <div
        className="absolute inset-0 [--at-x:var(--x)] [--at-y:var(--y)] [--from:var(--angle)] [--open:var(--spread)] [@container(max-width:480px)_and_(min-aspect-ratio:3/4)]:[--at-x:calc(var(--x)+14%)] [@container(max-width:480px)_and_(min-aspect-ratio:3/4)]:[--open:calc(var(--spread)*0.6)] [@container(max-aspect-ratio:3/4)]:[--at-x:calc(var(--x)+42%)] [@container(max-aspect-ratio:3/4)]:[--at-y:calc(var(--y)-30%)] [@container(max-aspect-ratio:3/4)]:[--from:calc(var(--angle)-94deg)]"
        style={
          {
            "--x": percent(originX),
            "--y": percent(originY),
            "--angle": `${angle}deg`,
            "--spread": `${spread}deg`,
            background: `conic-gradient(from var(--from) at var(--at-x) var(--at-y) in oklab, ${stops.join(", ")})`,
          } as CSSProperties
        }
      />
      <Grain amount={grain} size={grainSize} />
    </StaticLayer>
  );
}
