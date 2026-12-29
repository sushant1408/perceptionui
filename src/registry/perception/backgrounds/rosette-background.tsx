import type { CSSProperties } from "react";
import { percent } from "./kit/percent";
import { Grain, StaticLayer } from "./kit/static-layer";

export interface RosetteBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the outer lines: any CSS color. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** The color of the inner lines. @defaultValue "oklch(0.66 0.12 200)" */
  secondaryColor?: string;
  /** The color behind it, which the drawing fades into. Match the surface it sits on, like `var(--card)` in a card. @defaultValue "var(--background)" */
  backgroundColor?: string;
  /** How many ovals are turned around the center, from 6 to 90. @defaultValue 40 */
  petals?: number;
  /** How round each oval is, from 0.05 (a needle) to 1 (a circle). @defaultValue 0.42 */
  roundness?: number;
  /** How thick the lines are, in pixels, from 0.25 to 4. @defaultValue 1 */
  lineWidth?: number;
  /** How opaque the lines are, from 0 to 1. @defaultValue 0.7 */
  opacity?: number;
  /** How wide it is, as a multiple of the shorter side, from 0.3 to 3. @defaultValue 1.5 */
  size?: number;
  /** Where the center sits across the area, from 0 (left) to 1 (right). It can sit outside. @defaultValue 0.86 */
  originX?: number;
  /** Where the center sits down the area, from 0 (top) to 1 (bottom). It can sit outside. @defaultValue 0.5 */
  originY?: number;
  /** Whether it is mirrored left to right. @defaultValue false */
  flipX?: boolean;
  /** Whether it is upside down. @defaultValue false */
  flipY?: boolean;
  /** How much film grain covers it, from 0 to 1. At 0 it is smooth. @defaultValue 0 */
  grain?: number;
  /** The size of a grain, as a multiple of its natural size, from 0.5 to 4. @defaultValue 1 */
  grainSize?: number;
}

export const ROSETTE_BACKGROUND_DEFAULTS = {
  accentColor: "var(--primary)",
  secondaryColor: "oklch(0.66 0.12 200)",
  backgroundColor: "var(--background)",
  petals: 40,
  roundness: 0.42,
  lineWidth: 1,
  opacity: 0.7,
  size: 1.5,
  originX: 0.86,
  originY: 0.5,
  flipX: false,
  flipY: false,
  grain: 0,
  grainSize: 1,
} as const;

/** Fine line work turned around a center, as on a banknote, behind content. */
export function RosetteBackground({
  className,
  accentColor = ROSETTE_BACKGROUND_DEFAULTS.accentColor,
  secondaryColor = ROSETTE_BACKGROUND_DEFAULTS.secondaryColor,
  backgroundColor = ROSETTE_BACKGROUND_DEFAULTS.backgroundColor,
  petals = ROSETTE_BACKGROUND_DEFAULTS.petals,
  roundness = ROSETTE_BACKGROUND_DEFAULTS.roundness,
  lineWidth = ROSETTE_BACKGROUND_DEFAULTS.lineWidth,
  opacity = ROSETTE_BACKGROUND_DEFAULTS.opacity,
  size = ROSETTE_BACKGROUND_DEFAULTS.size,
  originX = ROSETTE_BACKGROUND_DEFAULTS.originX,
  originY = ROSETTE_BACKGROUND_DEFAULTS.originY,
  flipX = ROSETTE_BACKGROUND_DEFAULTS.flipX,
  flipY = ROSETTE_BACKGROUND_DEFAULTS.flipY,
  grain = ROSETTE_BACKGROUND_DEFAULTS.grain,
  grainSize = ROSETTE_BACKGROUND_DEFAULTS.grainSize,
}: RosetteBackgroundProps) {
  const count = Math.max(3, Math.round(petals));
  const rings = [
    { color: accentColor, long: 98, short: 98 * roundness, share: 1 },
    { color: secondaryColor, long: 58, short: 58 * Math.min(1, roundness * 1.5), share: 0.9 },
    { color: accentColor, long: 25, short: 25 * roundness, share: 0.8 },
  ];
  return (
    <StaticLayer slot="rosette-background" className={className} background={backgroundColor} flipX={flipX} flipY={flipY}>
      {/* In a tall, narrow area it is smaller and sits lower, to stay below the text. */}
      <svg
        className="absolute top-(--y) -translate-1/2 overflow-visible [--unit:1cqmin] [@container(max-aspect-ratio:1/1)]:top-[calc(var(--y)+38%)] [@container(max-aspect-ratio:1/1)]:[--unit:0.62cqmin]"
        viewBox="-100 -100 200 200"
        fill="none"
        strokeWidth={lineWidth}
        style={{ "--y": percent(originY), left: percent(originX), width: `calc(${(size * 100).toFixed(2)} * var(--unit))`, height: `calc(${(size * 100).toFixed(2)} * var(--unit))`, opacity } as CSSProperties}
      >
        {rings.map((ring) => (
          <g key={ring.long} style={{ stroke: ring.color }} opacity={ring.share}>
            {/* An oval looks the same after half a turn, so half a turn is all they need. */}
            {Array.from({ length: count }, (_, i) => (
              <ellipse key={i} rx={ring.long} ry={Number(ring.short.toFixed(2))} transform={`rotate(${((i * 180) / count).toFixed(3)})`} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
        ))}
      </svg>
      <Grain amount={grain} size={grainSize} even />
    </StaticLayer>
  );
}
