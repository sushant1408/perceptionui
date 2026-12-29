import { mix } from "./kit/mix";
import { percent } from "./kit/percent";
import { Grain, StaticLayer } from "./kit/static-layer";

export interface SlatsBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color at the bottom of every slat: any CSS color. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** The color halfway up a slat. @defaultValue "oklch(0.68 0.13 165)" */
  middleColor?: string;
  /** The color near the top of a slat, before it fades into the background. @defaultValue "oklch(0.52 0.09 215)" */
  topColor?: string;
  /** The color behind it, which the drawing fades into. Match the surface it sits on, like `var(--card)` in a card. @defaultValue "var(--background)" */
  backgroundColor?: string;
  /** How many slats there are, from 2 to 60. @defaultValue 18 */
  slats?: number;
  /** Where the lowest slat stands, from 0 (left) to 1 (right). @defaultValue 0.5 */
  originX?: number;
  /** The height of the lowest slat, as a share of the area, from 0 to 1. @defaultValue 0.26 */
  base?: number;
  /** How much taller the slats at the sides are, as a share of the area, from 0 to 1.2. At 0 they are all one height. @defaultValue 0.74 */
  rise?: number;
  /** How dark the shaded side of each slat is, from 0 to 1. At 0 the slats are flat. @defaultValue 0.3 */
  edge?: number;
  /** Whether it is upside down. @defaultValue false */
  flipY?: boolean;
  /** How much film grain covers it, from 0 to 1. At 0 it is smooth. @defaultValue 0.3 */
  grain?: number;
  /** The size of a grain, as a multiple of its natural size, from 0.5 to 4. @defaultValue 1 */
  grainSize?: number;
}

export const SLATS_BACKGROUND_DEFAULTS = {
  accentColor: "var(--primary)",
  middleColor: "oklch(0.68 0.13 165)",
  topColor: "oklch(0.52 0.09 215)",
  backgroundColor: "var(--background)",
  slats: 18,
  originX: 0.5,
  base: 0.26,
  rise: 0.74,
  edge: 0.3,
  flipY: false,
  grain: 0.3,
  grainSize: 1,
} as const;

/** A row of slats holding the same light at different heights, behind content. */
export function SlatsBackground({
  className,
  accentColor = SLATS_BACKGROUND_DEFAULTS.accentColor,
  middleColor = SLATS_BACKGROUND_DEFAULTS.middleColor,
  topColor = SLATS_BACKGROUND_DEFAULTS.topColor,
  backgroundColor = SLATS_BACKGROUND_DEFAULTS.backgroundColor,
  slats = SLATS_BACKGROUND_DEFAULTS.slats,
  originX = SLATS_BACKGROUND_DEFAULTS.originX,
  base = SLATS_BACKGROUND_DEFAULTS.base,
  rise = SLATS_BACKGROUND_DEFAULTS.rise,
  edge = SLATS_BACKGROUND_DEFAULTS.edge,
  flipY = SLATS_BACKGROUND_DEFAULTS.flipY,
  grain = SLATS_BACKGROUND_DEFAULTS.grain,
  grainSize = SLATS_BACKGROUND_DEFAULTS.grainSize,
}: SlatsBackgroundProps) {
  const count = Math.max(1, Math.round(slats));
  const tops = Array.from({ length: count }, (_, i) => base + rise * Math.min(1.3, (Math.abs((i + 0.5) / count - originX) * 2) ** 1.7));
  return (
    <StaticLayer slot="slats-background" className={className} background={backgroundColor} flipY={flipY}>
      <div className="absolute inset-0 flex">
        {tops.map((top, i) => (
          <div
            key={i}
            className="relative -mr-px flex-1"
            style={{
              background: `linear-gradient(to top in oklab, ${mix(accentColor, 0.78, "white")} 0%, ${accentColor} ${percent(top * 0.12)}, ${middleColor} ${percent(top * 0.4)}, ${mix(topColor, 0.55, backgroundColor)} ${percent(top * 0.7)}, ${backgroundColor} ${percent(top)})`,
            }}
          >
            <div
              className="absolute inset-0 bg-linear-to-r from-black/70 via-black/10 to-transparent"
              style={{ opacity: edge, maskImage: `linear-gradient(to top, black ${percent(top * 0.5)}, transparent ${percent(top)})` }}
            />
          </div>
        ))}
      </div>
      <Grain amount={grain} size={grainSize} />
    </StaticLayer>
  );
}
