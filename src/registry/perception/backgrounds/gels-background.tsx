import { fade } from "./kit/fade";
import { mix } from "./kit/mix";
import { percent } from "./kit/percent";
import { Grain, StaticLayer } from "./kit/static-layer";

export interface GelsBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the first sheet: any CSS color. The sheets between are mixed. @defaultValue "oklch(0.69 0.198 38)" */
  firstColor?: string;
  /** The color of the sheet in the middle. @defaultValue "oklch(0.85 0.15 92)" */
  middleColor?: string;
  /** The color of the last sheet. @defaultValue "oklch(0.6 0.12 215)" */
  lastColor?: string;
  /** The color behind it, which the drawing fades into. Match the surface it sits on, like `var(--card)` in a card. @defaultValue "var(--background)" */
  backgroundColor?: string;
  /** How many sheets are in the fan, from 2 to 16. @defaultValue 7 */
  sheets?: number;
  /** Where the middle of the fan points, in degrees clockwise from straight up. @defaultValue -46 */
  angle?: number;
  /** How far the fan opens, in degrees, from 0 to 360. @defaultValue 96 */
  spread?: number;
  /** How wide a sheet is, as a share of the shorter side, from 0.05 to 0.8. @defaultValue 0.34 */
  sheetWidth?: number;
  /** How long a sheet is, as a share of the shorter side, from 0.3 to 2. @defaultValue 1.05 */
  sheetLength?: number;
  /** How much color each sheet holds, from 0 to 1. Lower lets more through. @defaultValue 0.62 */
  opacity?: number;
  /** Where the pin that holds the sheets sits across the area, from 0 (left) to 1 (right). It can sit outside. @defaultValue 1.02 */
  originX?: number;
  /** Where the pin sits down the area, from 0 (top) to 1 (bottom). It can sit outside. @defaultValue 1.02 */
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

export const GELS_BACKGROUND_DEFAULTS = {
  firstColor: "oklch(0.69 0.198 38)",
  middleColor: "oklch(0.85 0.15 92)",
  lastColor: "oklch(0.6 0.12 215)",
  backgroundColor: "var(--background)",
  sheets: 7,
  angle: -46,
  spread: 96,
  sheetWidth: 0.34,
  sheetLength: 1.05,
  opacity: 0.62,
  originX: 1.02,
  originY: 1.02,
  flipX: false,
  flipY: false,
  grain: 0,
  grainSize: 1,
} as const;

/** A fan of see-through color sheets, mixing where they overlap, behind content. */
export function GelsBackground({
  className,
  firstColor = GELS_BACKGROUND_DEFAULTS.firstColor,
  middleColor = GELS_BACKGROUND_DEFAULTS.middleColor,
  lastColor = GELS_BACKGROUND_DEFAULTS.lastColor,
  backgroundColor = GELS_BACKGROUND_DEFAULTS.backgroundColor,
  sheets = GELS_BACKGROUND_DEFAULTS.sheets,
  angle = GELS_BACKGROUND_DEFAULTS.angle,
  spread = GELS_BACKGROUND_DEFAULTS.spread,
  sheetWidth = GELS_BACKGROUND_DEFAULTS.sheetWidth,
  sheetLength = GELS_BACKGROUND_DEFAULTS.sheetLength,
  opacity = GELS_BACKGROUND_DEFAULTS.opacity,
  originX = GELS_BACKGROUND_DEFAULTS.originX,
  originY = GELS_BACKGROUND_DEFAULTS.originY,
  flipX = GELS_BACKGROUND_DEFAULTS.flipX,
  flipY = GELS_BACKGROUND_DEFAULTS.flipY,
  grain = GELS_BACKGROUND_DEFAULTS.grain,
  grainSize = GELS_BACKGROUND_DEFAULTS.grainSize,
}: GelsBackgroundProps) {
  const count = Math.max(2, Math.round(sheets));
  const tint = (share: number) => (share < 0.5 ? mix(middleColor, share * 2, firstColor) : mix(lastColor, share * 2 - 1, middleColor));
  return (
    <StaticLayer slot="gels-background" className={className} background={backgroundColor} flipX={flipX} flipY={flipY}>
      {/* In a tall, narrow area the fan is smaller, to stay below the text. */}
      {Array.from({ length: count }, (_, i) => {
        const share = i / (count - 1);
        const color = tint(share);
        return (
          <div
            key={i}
            className="absolute origin-bottom -translate-x-1/2 -translate-y-full rounded-[2.4cqmin] [--unit:1cqmin] [@container(max-aspect-ratio:1/1)]:[--unit:0.62cqmin]"
            style={{
              left: percent(originX),
              top: percent(originY),
              width: `calc(${(sheetWidth * 100).toFixed(2)} * var(--unit))`,
              height: `calc(${(sheetLength * 100).toFixed(2)} * var(--unit))`,
              rotate: `${(angle + (share - 0.5) * spread).toFixed(2)}deg`,
              background: `linear-gradient(${fade(color, opacity)}, ${fade(color, opacity * 0.72)})`,
              boxShadow: `inset 0 0 0 1px ${fade(mix(color, 0.5, "white"), 0.5)}`,
            }}
          />
        );
      })}
      <Grain amount={grain} size={grainSize} />
    </StaticLayer>
  );
}
