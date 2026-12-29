import { percent } from "./kit/percent";
import { svgUrl } from "./kit/svg-url";
import { Grain, StaticLayer } from "./kit/static-layer";

export interface ScalesBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the waves at the bottom: any CSS color. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** The color they turn as they rise. @defaultValue "oklch(0.62 0.11 200)" */
  secondaryColor?: string;
  /** The color behind it, which the drawing fades into. Match the surface it sits on, like `var(--card)` in a card. @defaultValue "var(--background)" */
  backgroundColor?: string;
  /** The width of one wave, in pixels, from 24 to 200. @defaultValue 72 */
  scaleSize?: number;
  /** How many bands each wave has, from 1 to 8. @defaultValue 4 */
  rings?: number;
  /** How much of a band is filled, from 0.05 to 0.95. @defaultValue 0.42 */
  lineWidth?: number;
  /** How opaque the waves are, from 0 to 1. @defaultValue 0.85 */
  opacity?: number;
  /** How far up they reach before they are gone, as a share of the height, from 0.2 to 1.5. @defaultValue 0.6 */
  height?: number;
  /** Whether it is upside down. @defaultValue false */
  flipY?: boolean;
  /** How much film grain covers it, from 0 to 1. At 0 it is smooth. @defaultValue 0 */
  grain?: number;
  /** The size of a grain, as a multiple of its natural size, from 0.5 to 4. @defaultValue 1 */
  grainSize?: number;
}

export const SCALES_BACKGROUND_DEFAULTS = {
  accentColor: "var(--primary)",
  secondaryColor: "oklch(0.62 0.11 200)",
  backgroundColor: "var(--background)",
  scaleSize: 72,
  rings: 4,
  lineWidth: 0.42,
  opacity: 0.85,
  height: 0.6,
  flipY: false,
  grain: 0,
  grainSize: 1,
} as const;

/** One repeat of the pattern. Each row hides the bottom of the row behind it, so it is painted back to front and light becomes opacity. */
function waves(rings: number, lineWidth: number) {
  const bands = Array.from({ length: rings }, (_, i) => {
    const outer = 100 * (1 - i / rings);
    return `<circle r='${outer.toFixed(2)}' fill='white'/><circle r='${(outer - (100 / rings) * lineWidth).toFixed(2)}'/>`;
  }).join("");
  const rows = [-1, 0, 1, 2, 3, 4].flatMap((row) => (row % 2 ? [0, 200] : [-100, 100, 300]).map((x) => `<g transform='translate(${x} ${row * 50})'>${bands}</g>`));
  return svgUrl(200, 100, `<filter id='a' color-interpolation-filters='sRGB'><feColorMatrix type='luminanceToAlpha'/></filter><g filter='url(#a)'><path d='M-200-200H400V400H-200Z'/>${rows.join("")}</g>`);
}

/** Overlapping waves of concentric bands, after the Japanese seigaiha pattern, behind content. */
export function ScalesBackground({
  className,
  accentColor = SCALES_BACKGROUND_DEFAULTS.accentColor,
  secondaryColor = SCALES_BACKGROUND_DEFAULTS.secondaryColor,
  backgroundColor = SCALES_BACKGROUND_DEFAULTS.backgroundColor,
  scaleSize = SCALES_BACKGROUND_DEFAULTS.scaleSize,
  rings = SCALES_BACKGROUND_DEFAULTS.rings,
  lineWidth = SCALES_BACKGROUND_DEFAULTS.lineWidth,
  opacity = SCALES_BACKGROUND_DEFAULTS.opacity,
  height = SCALES_BACKGROUND_DEFAULTS.height,
  flipY = SCALES_BACKGROUND_DEFAULTS.flipY,
  grain = SCALES_BACKGROUND_DEFAULTS.grain,
  grainSize = SCALES_BACKGROUND_DEFAULTS.grainSize,
}: ScalesBackgroundProps) {
  const pattern = waves(Math.max(1, Math.round(rings)), lineWidth);
  return (
    <StaticLayer slot="scales-background" className={className} background={backgroundColor} flipY={flipY}>
      <div className="absolute inset-0" style={{ opacity, maskImage: `linear-gradient(to top, black ${percent(height * 0.15)}, rgb(0 0 0 / 0.55) ${percent(height * 0.5)}, transparent ${percent(height)})` }}>
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(to top in oklab, ${accentColor}, ${secondaryColor} ${percent(height * 0.7)})`, maskImage: pattern, maskSize: `${scaleSize}px ${scaleSize / 2}px`, maskPosition: "50% 100%" }}
        />
      </div>
      <Grain amount={grain} size={grainSize} even />
    </StaticLayer>
  );
}
