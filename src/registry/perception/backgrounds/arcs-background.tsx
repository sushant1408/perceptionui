import { percent } from "./kit/percent";
import { Grain, StaticLayer } from "./kit/static-layer";

export interface ArcsBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the innermost ring: any CSS color. @defaultValue "oklch(0.93 0.06 100)" */
  ring1Color?: string;
  /** The color of the second ring. @defaultValue "oklch(0.86 0.17 112)" */
  ring2Color?: string;
  /** The color of the third ring. @defaultValue "oklch(0.742 0.185 125)" */
  ring3Color?: string;
  /** The color of the fourth ring. @defaultValue "oklch(0.6 0.115 155)" */
  ring4Color?: string;
  /** The color of the fifth ring. @defaultValue "oklch(0.44 0.075 185)" */
  ring5Color?: string;
  /** The color of the outermost ring. @defaultValue "oklch(0.31 0.045 205)" */
  ring6Color?: string;
  /** The color behind it, which the drawing fades into. Match the surface it sits on, like `var(--card)` in a card. @defaultValue "var(--background)" */
  backgroundColor?: string;
  /** Where the center of the rings sits across the area, from 0 (left) to 1 (right). It can sit outside. @defaultValue 1 */
  originX?: number;
  /** Where the center sits down the area, from 0 (top) to 1 (bottom). It can sit outside. @defaultValue 1 */
  originY?: number;
  /** How wide each ring is, as a share of the shorter side, from 0.02 to 0.3. @defaultValue 0.12 */
  ringWidth?: number;
  /** The size of the empty center, as a share of the shorter side, from 0 to 0.8. @defaultValue 0.24 */
  hollow?: number;
  /** Whether it is mirrored left to right. @defaultValue false */
  flipX?: boolean;
  /** Whether it is upside down. @defaultValue false */
  flipY?: boolean;
  /** How much film grain covers it, from 0 to 1. At 0 it is smooth. @defaultValue 0 */
  grain?: number;
  /** The size of a grain, as a multiple of its natural size, from 0.5 to 4. @defaultValue 1 */
  grainSize?: number;
}

export const ARCS_BACKGROUND_DEFAULTS = {
  ring1Color: "oklch(0.93 0.06 100)",
  ring2Color: "oklch(0.86 0.17 112)",
  ring3Color: "oklch(0.742 0.185 125)",
  ring4Color: "oklch(0.6 0.115 155)",
  ring5Color: "oklch(0.44 0.075 185)",
  ring6Color: "oklch(0.31 0.045 205)",
  backgroundColor: "var(--background)",
  originX: 1,
  originY: 1,
  ringWidth: 0.12,
  hollow: 0.24,
  flipX: false,
  flipY: false,
  grain: 0,
  grainSize: 1,
} as const;

/** Hard-edged rings of flat color around one corner, behind content. */
export function ArcsBackground({
  className,
  ring1Color = ARCS_BACKGROUND_DEFAULTS.ring1Color,
  ring2Color = ARCS_BACKGROUND_DEFAULTS.ring2Color,
  ring3Color = ARCS_BACKGROUND_DEFAULTS.ring3Color,
  ring4Color = ARCS_BACKGROUND_DEFAULTS.ring4Color,
  ring5Color = ARCS_BACKGROUND_DEFAULTS.ring5Color,
  ring6Color = ARCS_BACKGROUND_DEFAULTS.ring6Color,
  backgroundColor = ARCS_BACKGROUND_DEFAULTS.backgroundColor,
  originX = ARCS_BACKGROUND_DEFAULTS.originX,
  originY = ARCS_BACKGROUND_DEFAULTS.originY,
  ringWidth = ARCS_BACKGROUND_DEFAULTS.ringWidth,
  hollow = ARCS_BACKGROUND_DEFAULTS.hollow,
  flipX = ARCS_BACKGROUND_DEFAULTS.flipX,
  flipY = ARCS_BACKGROUND_DEFAULTS.flipY,
  grain = ARCS_BACKGROUND_DEFAULTS.grain,
  grainSize = ARCS_BACKGROUND_DEFAULTS.grainSize,
}: ArcsBackgroundProps) {
  const edge = (ring: number) => `calc(${((hollow + ringWidth * ring) * 100).toFixed(2)} * var(--unit))`;
  const rings = [ring1Color, ring2Color, ring3Color, ring4Color, ring5Color, ring6Color];
  // Each ring starts half a pixel after the last one ends, so the edges stay smooth.
  const stops = rings.map((color, i) => `${color} calc(${edge(i)} + 0.5px), ${color} ${edge(i + 1)}`);
  return (
    <StaticLayer slot="arcs-background" className={className} background={backgroundColor} flipX={flipX} flipY={flipY}>
      <div
        className="absolute inset-0 [--unit:1cqmin] [@container(max-width:480px)_and_(min-aspect-ratio:3/4)]:[--unit:0.66cqmin]"
        style={{ background: `radial-gradient(circle at ${percent(originX)} ${percent(originY)}, ${backgroundColor} ${edge(0)}, ${stops.join(", ")}, ${backgroundColor} calc(${edge(rings.length)} + 0.5px))` }}
      />
      <Grain amount={grain} size={grainSize} />
    </StaticLayer>
  );
}
