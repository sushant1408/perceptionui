import { fade } from "./kit/fade";
import { Grain, StaticLayer } from "./kit/static-layer";

export interface MarginsBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the hatching and the rules: any CSS color. @defaultValue "var(--foreground)" */
  color?: string;
  /** The color of the four corner marks. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** The color behind it, which the drawing fades into. Match the surface it sits on, like `var(--card)` in a card. @defaultValue "var(--background)" */
  backgroundColor?: string;
  /** The width of the clear middle, as a share of the area, from 0.4 to 1. In a card the frame closes in to a thin edge. @defaultValue 0.72 */
  column?: number;
  /** The height of the hatching above and below, as a share of the area, from 0 to 0.3. @defaultValue 0.13 */
  band?: number;
  /** The space between the hatched lines, in pixels, from 4 to 24. @defaultValue 8 */
  lineGap?: number;
  /** How opaque the hatching is, from 0 to 1. @defaultValue 0.17 */
  opacity?: number;
  /** Whether it is mirrored left to right. @defaultValue false */
  flipX?: boolean;
  /** How much film grain covers it, from 0 to 1. At 0 it is smooth. @defaultValue 0 */
  grain?: number;
  /** The size of a grain, as a multiple of its natural size, from 0.5 to 4. @defaultValue 1 */
  grainSize?: number;
}

export const MARGINS_BACKGROUND_DEFAULTS = {
  color: "var(--foreground)",
  accentColor: "var(--primary)",
  backgroundColor: "var(--background)",
  column: 0.72,
  band: 0.13,
  lineGap: 8,
  opacity: 0.17,
  flipX: false,
  grain: 0,
  grainSize: 1,
} as const;

const HATCH = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'><path d='M-2 2 2-2M0 8 8 0M6 10l4-4' stroke='black'/></svg>")}")`;

const CORNERS = ["-top-[3px] -left-[3px]", "-top-[3px] -right-[3px]", "-bottom-[3px] -left-[3px]", "-right-[3px] -bottom-[3px]"];

/** A hatched margin, ruled edges and corner marks around a clear middle for content. */
export function MarginsBackground({
  className,
  color = MARGINS_BACKGROUND_DEFAULTS.color,
  accentColor = MARGINS_BACKGROUND_DEFAULTS.accentColor,
  backgroundColor = MARGINS_BACKGROUND_DEFAULTS.backgroundColor,
  column = MARGINS_BACKGROUND_DEFAULTS.column,
  band = MARGINS_BACKGROUND_DEFAULTS.band,
  lineGap = MARGINS_BACKGROUND_DEFAULTS.lineGap,
  opacity = MARGINS_BACKGROUND_DEFAULTS.opacity,
  flipX = MARGINS_BACKGROUND_DEFAULTS.flipX,
  grain = MARGINS_BACKGROUND_DEFAULTS.grain,
  grainSize = MARGINS_BACKGROUND_DEFAULTS.grainSize,
}: MarginsBackgroundProps) {
  // In a card there is no room for wide margins, so the frame closes in to a thin edge and never runs through the text.
  const side = `round(min(${((1 - column) * 50).toFixed(2)}cqw, max(12px, (100cqw - 480px) / 2)), 1px)`;
  const end = `round(min(${(band * 100).toFixed(2)}cqh, max(12px, (100cqh - 260px) / 2)), 1px)`;
  const borderColor = fade(color, 0.16);
  return (
    <StaticLayer slot="margins-background" className={className} background={backgroundColor} flipX={flipX}>
      <div className="absolute inset-0" style={{ background: fade(color, opacity), maskImage: HATCH, maskSize: `${lineGap}px ${lineGap}px` }} />
      <div className="absolute" style={{ inset: `${end} ${side}`, background: backgroundColor }} />
      <div className="absolute inset-y-0 border-x" style={{ left: side, right: side, borderColor }} />
      <div className="absolute inset-x-0 border-y" style={{ top: end, bottom: end, borderColor }} />
      <div className="absolute" style={{ inset: `${end} ${side}` }}>
        {CORNERS.map((corner) => (
          <span key={corner} className={`absolute size-[7px] border ${corner}`} style={{ borderColor: accentColor, background: backgroundColor }} />
        ))}
      </div>
      <Grain amount={grain} size={grainSize} even />
    </StaticLayer>
  );
}
