import { percent } from "./kit/percent";
import { Grain, StaticLayer } from "./kit/static-layer";

export interface WindowBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the sunlight: any CSS color. @defaultValue "oklch(0.92 0.1 86)" */
  accentColor?: string;
  /** The color of the wall the light falls on. @defaultValue "color-mix(in oklab, oklch(0.58 0.07 50) 22%, var(--background))" */
  backgroundColor?: string;
  /** How many panes the window has across, from 1 to 6. @defaultValue 3 */
  columns?: number;
  /** How many panes it has down, from 1 to 8. @defaultValue 4 */
  rows?: number;
  /** How steeply the light falls, in degrees, from -45 to 45. @defaultValue 20 */
  angle?: number;
  /** How soft the edges of the light are, in pixels, from 0 to 30. They soften further with distance. @defaultValue 7 */
  blur?: number;
  /** How bright the light is, from 0 to 1. @defaultValue 0.68 */
  opacity?: number;
  /** Where the middle of the light sits across the area, from 0 (left) to 1 (right). @defaultValue 0.72 */
  originX?: number;
  /** Whether it is mirrored left to right. @defaultValue false */
  flipX?: boolean;
  /** Whether it is upside down. @defaultValue false */
  flipY?: boolean;
  /** How much film grain covers it, from 0 to 1. At 0 it is smooth. @defaultValue 0.2 */
  grain?: number;
  /** The size of a grain, as a multiple of its natural size, from 0.5 to 4. @defaultValue 1 */
  grainSize?: number;
}

export const WINDOW_BACKGROUND_DEFAULTS = {
  accentColor: "oklch(0.92 0.1 86)",
  backgroundColor: "color-mix(in oklab, oklch(0.58 0.07 50) 22%, var(--background))",
  columns: 3,
  rows: 4,
  angle: 20,
  blur: 7,
  opacity: 0.68,
  originX: 0.72,
  flipX: false,
  flipY: false,
  grain: 0.2,
  grainSize: 1,
} as const;

/** Late sunlight through a window, falling across a wall behind content. */
export function WindowBackground({
  className,
  accentColor = WINDOW_BACKGROUND_DEFAULTS.accentColor,
  backgroundColor = WINDOW_BACKGROUND_DEFAULTS.backgroundColor,
  columns = WINDOW_BACKGROUND_DEFAULTS.columns,
  rows = WINDOW_BACKGROUND_DEFAULTS.rows,
  angle = WINDOW_BACKGROUND_DEFAULTS.angle,
  blur = WINDOW_BACKGROUND_DEFAULTS.blur,
  opacity = WINDOW_BACKGROUND_DEFAULTS.opacity,
  originX = WINDOW_BACKGROUND_DEFAULTS.originX,
  flipX = WINDOW_BACKGROUND_DEFAULTS.flipX,
  flipY = WINDOW_BACKGROUND_DEFAULTS.flipY,
  grain = WINDOW_BACKGROUND_DEFAULTS.grain,
  grainSize = WINDOW_BACKGROUND_DEFAULTS.grainSize,
}: WindowBackgroundProps) {
  const gap = "clamp(8px, 2.6cqmin, 26px)";
  const panes = (
    <div className="absolute inset-0 grid" style={{ gap, gridTemplateColumns: `repeat(${Math.max(1, Math.round(columns))}, 1fr)`, gridTemplateRows: `repeat(${Math.max(1, Math.round(rows))}, 1fr)` }}>
      {Array.from({ length: Math.max(1, Math.round(columns)) * Math.max(1, Math.round(rows)) }, (_, i) => (
        <div key={i} style={{ background: accentColor }} />
      ))}
    </div>
  );
  // The light is sharpest near the glass and softer the further it has to travel.
  const layers = [
    { filter: `blur(${blur}px)`, maskImage: "linear-gradient(black 30%, transparent 70%)" },
    { filter: `blur(${blur * 2.5}px)`, maskImage: "linear-gradient(transparent 30%, black 70%, rgb(0 0 0 / 0.35))" },
  ];
  return (
    <StaticLayer slot="window-background" className={className} background={backgroundColor} flipX={flipX} flipY={flipY}>
      {/* In a tall, narrow area the light falls lower, below the text. */}
      <div
        className="absolute -top-[12%] h-[124%] w-[min(46cqw,90cqh)] -translate-x-1/2 [@container(max-aspect-ratio:1/1)]:top-[60%] [@container(max-aspect-ratio:1/1)]:h-[56%] [@container(max-aspect-ratio:1/1)]:w-[58cqw]"
        style={{ left: percent(originX), opacity, transform: `skewY(${angle}deg) skewX(${angle * -0.6}deg)` }}
      >
        {layers.map((layer) => (
          <div key={layer.maskImage} className="absolute -inset-24" style={{ maskImage: layer.maskImage }}>
            {/* The mask is larger than the light, so the blur never meets its edge. */}
            <div className="absolute inset-24" style={{ filter: layer.filter }}>
              {panes}
            </div>
          </div>
        ))}
      </div>
      <Grain amount={grain} size={grainSize} />
    </StaticLayer>
  );
}
