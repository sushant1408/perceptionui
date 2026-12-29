import { fade } from "./kit/fade";
import { percent } from "./kit/percent";
import { Grain, StaticLayer } from "./kit/static-layer";

export interface PinholesBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the dots no light reaches: any CSS color. @defaultValue "var(--foreground)" */
  color?: string;
  /** The color of the light at the bottom left. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** The color of the light at the top right. @defaultValue "oklch(0.66 0.13 228)" */
  secondaryColor?: string;
  /** The color of the light at the bottom right. @defaultValue "oklch(0.69 0.198 38)" */
  tertiaryColor?: string;
  /** The color behind it, which the drawing fades into. Match the surface it sits on, like `var(--card)` in a card. @defaultValue "var(--background)" */
  backgroundColor?: string;
  /** The space from one dot to the next, in pixels, from 6 to 40. @defaultValue 14 */
  gap?: number;
  /** The radius of a dot, in pixels, from 0.5 to 6. @defaultValue 1.75 */
  dotSize?: number;
  /** How opaque the unlit dots are, from 0 to 1. @defaultValue 0.2 */
  opacity?: number;
  /** Where the clearing for text sits across the area, from 0 (left) to 1 (right). @defaultValue 0.5 */
  originX?: number;
  /** Where the clearing sits down the area, from 0 (top) to 1 (bottom). @defaultValue 0.5 */
  originY?: number;
  /** The size of the clearing, as a share of the area, from 0 to 1. At 0 the dots fill it all. @defaultValue 0.62 */
  clearing?: number;
  /** Whether it is mirrored left to right. @defaultValue false */
  flipX?: boolean;
  /** Whether it is upside down. @defaultValue false */
  flipY?: boolean;
  /** How much film grain covers it, from 0 to 1. At 0 it is smooth. @defaultValue 0 */
  grain?: number;
  /** The size of a grain, as a multiple of its natural size, from 0.5 to 4. @defaultValue 1 */
  grainSize?: number;
}

export const PINHOLES_BACKGROUND_DEFAULTS = {
  color: "var(--foreground)",
  accentColor: "var(--primary)",
  secondaryColor: "oklch(0.66 0.13 228)",
  tertiaryColor: "oklch(0.69 0.198 38)",
  backgroundColor: "var(--background)",
  gap: 14,
  dotSize: 1.75,
  opacity: 0.2,
  originX: 0.5,
  originY: 0.5,
  clearing: 0.62,
  flipX: false,
  flipY: false,
  grain: 0,
  grainSize: 1,
} as const;

/** Staggered dots with colored light behind them, clearing in the middle for content. */
export function PinholesBackground({
  className,
  color = PINHOLES_BACKGROUND_DEFAULTS.color,
  accentColor = PINHOLES_BACKGROUND_DEFAULTS.accentColor,
  secondaryColor = PINHOLES_BACKGROUND_DEFAULTS.secondaryColor,
  tertiaryColor = PINHOLES_BACKGROUND_DEFAULTS.tertiaryColor,
  backgroundColor = PINHOLES_BACKGROUND_DEFAULTS.backgroundColor,
  gap = PINHOLES_BACKGROUND_DEFAULTS.gap,
  dotSize = PINHOLES_BACKGROUND_DEFAULTS.dotSize,
  opacity = PINHOLES_BACKGROUND_DEFAULTS.opacity,
  originX = PINHOLES_BACKGROUND_DEFAULTS.originX,
  originY = PINHOLES_BACKGROUND_DEFAULTS.originY,
  clearing = PINHOLES_BACKGROUND_DEFAULTS.clearing,
  flipX = PINHOLES_BACKGROUND_DEFAULTS.flipX,
  flipY = PINHOLES_BACKGROUND_DEFAULTS.flipY,
  grain = PINHOLES_BACKGROUND_DEFAULTS.grain,
  grainSize = PINHOLES_BACKGROUND_DEFAULTS.grainSize,
}: PinholesBackgroundProps) {
  const dot = `radial-gradient(circle, black ${dotSize - 0.25}px, transparent ${dotSize + 0.25}px)`;
  // Two grids of dots, one set between the other's: rows √3 apart make every neighbor the same distance away.
  const row = Number((gap * Math.sqrt(3)).toFixed(3));
  const clear = clearing > 0 ? `radial-gradient(ellipse ${percent(clearing)} ${percent(clearing)} at ${percent(originX)} ${percent(originY)}, transparent 35%, black)` : "linear-gradient(black, black)";
  return (
    <StaticLayer slot="pinholes-background" className={className} background={backgroundColor} flipX={flipX} flipY={flipY}>
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 70% 90% at 4% 100%, ${accentColor}, transparent), radial-gradient(ellipse 65% 95% at 98% 2%, ${secondaryColor}, transparent), radial-gradient(ellipse 35% 45% at 92% 100%, ${tertiaryColor}, transparent), ${fade(color, opacity)}`,
          maskImage: `${clear}, ${dot}, ${dot}`,
          maskSize: `100% 100%, ${gap}px ${row}px, ${gap}px ${row}px`,
          maskPosition: `0 0, 0 0, ${gap / 2}px ${row / 2}px`,
          maskComposite: "intersect, add, add",
        }}
      />
      <Grain amount={grain} size={grainSize} even />
    </StaticLayer>
  );
}
