import { fade } from "./kit/fade";
import { percent } from "./kit/percent";
import { Grain, StaticLayer } from "./kit/static-layer";

export interface BlueprintBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the lines: any CSS color. @defaultValue "var(--foreground)" */
  color?: string;
  /** The color of the marks where the heavy lines cross. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** The color behind it, which the drawing fades into. Match the surface it sits on, like `var(--card)` in a card. @defaultValue "var(--background)" */
  backgroundColor?: string;
  /** The size of a small square, in pixels, from 8 to 80. A heavy line follows every fifth. @defaultValue 24 */
  cellSize?: number;
  /** How far the grid is turned, in degrees. @defaultValue 0 */
  angle?: number;
  /** How opaque the fine lines are, from 0 to 1. @defaultValue 0.05 */
  opacity?: number;
  /** How opaque the heavy lines are, from 0 to 1. @defaultValue 0.13 */
  majorOpacity?: number;
  /** How far each mark reaches from its crossing, in pixels, from 0 to 12. At 0 there are none. @defaultValue 5 */
  markSize?: number;
  /** Where the quiet spot for text sits across the area, from 0 (left) to 1 (right). @defaultValue 0.5 */
  originX?: number;
  /** Where the quiet spot sits down the area, from 0 (top) to 1 (bottom). @defaultValue 0.5 */
  originY?: number;
  /** How far from the quiet spot the grid is gone, as a share of the area, from 0.4 to 2. @defaultValue 0.95 */
  reach?: number;
  /** How much film grain covers it, from 0 to 1. At 0 it is smooth. @defaultValue 0 */
  grain?: number;
  /** The size of a grain, as a multiple of its natural size, from 0.5 to 4. @defaultValue 1 */
  grainSize?: number;
}

export const BLUEPRINT_BACKGROUND_DEFAULTS = {
  color: "var(--foreground)",
  accentColor: "var(--primary)",
  backgroundColor: "var(--background)",
  cellSize: 24,
  angle: 0,
  opacity: 0.05,
  majorOpacity: 0.13,
  markSize: 5,
  originX: 0.5,
  originY: 0.5,
  reach: 0.95,
  grain: 0,
  grainSize: 1,
} as const;

const lines = (color: string) => `linear-gradient(to right, ${color} 1px, transparent 1px), linear-gradient(${color} 1px, transparent 1px)`;

/** Drafting paper: fine and heavy lines, with a mark on each crossing, behind content. */
export function BlueprintBackground({
  className,
  color = BLUEPRINT_BACKGROUND_DEFAULTS.color,
  accentColor = BLUEPRINT_BACKGROUND_DEFAULTS.accentColor,
  backgroundColor = BLUEPRINT_BACKGROUND_DEFAULTS.backgroundColor,
  cellSize = BLUEPRINT_BACKGROUND_DEFAULTS.cellSize,
  angle = BLUEPRINT_BACKGROUND_DEFAULTS.angle,
  opacity = BLUEPRINT_BACKGROUND_DEFAULTS.opacity,
  majorOpacity = BLUEPRINT_BACKGROUND_DEFAULTS.majorOpacity,
  markSize = BLUEPRINT_BACKGROUND_DEFAULTS.markSize,
  originX = BLUEPRINT_BACKGROUND_DEFAULTS.originX,
  originY = BLUEPRINT_BACKGROUND_DEFAULTS.originY,
  reach = BLUEPRINT_BACKGROUND_DEFAULTS.reach,
  grain = BLUEPRINT_BACKGROUND_DEFAULTS.grain,
  grainSize = BLUEPRINT_BACKGROUND_DEFAULTS.grainSize,
}: BlueprintBackgroundProps) {
  const at = `${percent(originX)} ${percent(originY)}`;
  const cell = `${cellSize}px ${cellSize}px`;
  const block = `${cellSize * 5}px ${cellSize * 5}px`;
  // From the middle, in whole pixels, so every line is one crisp pixel and a crossing sits dead center.
  const middle = "calc(var(--side) / 2)";
  const mark = `calc(var(--side) / 2 - ${cellSize * 2.5}px + 0.5px)`;
  return (
    <StaticLayer slot="blueprint-background" className={className} background={backgroundColor}>
      <div
        className="absolute inset-0 [--side:calc(round(up,hypot(100cqw,100cqh),2px)+2px)]"
        style={{
          maskImage: `radial-gradient(ellipse ${percent(reach)} ${percent(reach)} at ${at}, black 25%, transparent), radial-gradient(ellipse 45% 40% at ${at}, rgb(0 0 0 / 0.3) 30%, black)`,
          maskComposite: "intersect",
        }}
      >
        {/* A square as wide as the area's diagonal, so a turned grid still reaches every corner. */}
        <div className="absolute top-1/2 left-1/2 size-(--side) -translate-1/2" style={{ rotate: `${angle}deg` }}>
          <div className="absolute inset-0" style={{ backgroundImage: lines(fade(color, opacity)), backgroundSize: cell, backgroundPosition: `${middle} ${middle}` }} />
          <div className="absolute inset-0" style={{ backgroundImage: lines(fade(color, majorOpacity)), backgroundSize: block, backgroundPosition: `${middle} ${middle}` }} />
          {markSize > 0 && (
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: lines(accentColor),
                backgroundSize: block,
                backgroundPosition: `${middle} ${middle}`,
                maskImage: `radial-gradient(circle, black ${markSize}px, transparent ${markSize + 0.5}px)`,
                maskSize: block,
                maskPosition: `${mark} ${mark}`,
              }}
            />
          )}
        </div>
      </div>
      <Grain amount={grain} size={grainSize} even />
    </StaticLayer>
  );
}
