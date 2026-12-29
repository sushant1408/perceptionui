import { mix } from "./kit/mix";
import { percent } from "./kit/percent";
import { Grain, StaticLayer } from "./kit/static-layer";

export interface DawnBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color at the very bottom: any CSS color. @defaultValue "oklch(0.69 0.198 38)" */
  horizonColor?: string;
  /** The color just above the horizon. @defaultValue "oklch(0.8 0.135 68)" */
  lowColor?: string;
  /** The color in the middle, the lightest of the five. @defaultValue "oklch(0.87 0.085 100)" */
  middleColor?: string;
  /** The color above the middle. @defaultValue "color-mix(in oklab, oklch(0.88 0.08 200) 84%, var(--background))" */
  highColor?: string;
  /** The last color before it fades into the background. @defaultValue "color-mix(in oklab, oklch(0.72 0.13 238) 62%, var(--background))" */
  topColor?: string;
  /** The color behind it, which the drawing fades into. Match the surface it sits on, like `var(--card)` in a card. @defaultValue "var(--background)" */
  backgroundColor?: string;
  /** How far up the color reaches, as a share of the height, from 0.3 to 1.4. @defaultValue 0.78 */
  height?: number;
  /** Which way the color rises, in degrees. 0 is straight up, 90 is to the right. @defaultValue 0 */
  angle?: number;
  /** Whether it is upside down. @defaultValue false */
  flipY?: boolean;
  /** How much film grain covers it, from 0 to 1. At 0 it is smooth. @defaultValue 0.55 */
  grain?: number;
  /** The size of a grain, as a multiple of its natural size, from 0.5 to 4. @defaultValue 1 */
  grainSize?: number;
}

export const DAWN_BACKGROUND_DEFAULTS = {
  horizonColor: "oklch(0.69 0.198 38)",
  lowColor: "oklch(0.8 0.135 68)",
  middleColor: "oklch(0.87 0.085 100)",
  highColor: "color-mix(in oklab, oklch(0.88 0.08 200) 84%, var(--background))",
  topColor: "color-mix(in oklab, oklch(0.72 0.13 238) 62%, var(--background))",
  backgroundColor: "var(--background)",
  height: 0.78,
  angle: 0,
  flipY: false,
  grain: 0.55,
  grainSize: 1,
} as const;

/** The sky just before sunrise: a grainy linear gradient behind content. */
export function DawnBackground({
  className,
  horizonColor = DAWN_BACKGROUND_DEFAULTS.horizonColor,
  lowColor = DAWN_BACKGROUND_DEFAULTS.lowColor,
  middleColor = DAWN_BACKGROUND_DEFAULTS.middleColor,
  highColor = DAWN_BACKGROUND_DEFAULTS.highColor,
  topColor = DAWN_BACKGROUND_DEFAULTS.topColor,
  backgroundColor = DAWN_BACKGROUND_DEFAULTS.backgroundColor,
  height = DAWN_BACKGROUND_DEFAULTS.height,
  angle = DAWN_BACKGROUND_DEFAULTS.angle,
  flipY = DAWN_BACKGROUND_DEFAULTS.flipY,
  grain = DAWN_BACKGROUND_DEFAULTS.grain,
  grainSize = DAWN_BACKGROUND_DEFAULTS.grainSize,
}: DawnBackgroundProps) {
  const at = (share: number) => percent(height * share);
  // Pale yellow and teal in between, so orange never meets blue as mud.
  const stops = [`${horizonColor} 0%`, `${lowColor} ${at(0.16)}`, `${middleColor} ${at(0.31)}`, `${highColor} ${at(0.47)}`, `${topColor} ${at(0.63)}`, `${mix(topColor, 0.34, backgroundColor)} ${at(0.82)}`, `${backgroundColor} ${at(1)}`];
  return (
    <StaticLayer slot="dawn-background" className={className} background={backgroundColor} flipY={flipY}>
      <div className="absolute inset-0" style={{ background: `linear-gradient(${angle}deg in oklab, ${stops.join(", ")})` }} />
      <Grain amount={grain} size={grainSize} />
    </StaticLayer>
  );
}
