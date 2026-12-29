import { mix } from "./kit/mix";
import { percent } from "./kit/percent";
import { Grain, StaticLayer } from "./kit/static-layer";

export interface EclipseBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the light: any CSS color. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** The color behind it, which the drawing fades into. Match the surface it sits on, like `var(--card)` in a card. @defaultValue "var(--background)" */
  backgroundColor?: string;
  /** Where the brightest point sits across the area, from 0 (left) to 1 (right). @defaultValue 0.5 */
  originX?: number;
  /** Where the brightest point sits down the area, from 0 (top) to 1 (bottom). @defaultValue 0.66 */
  originY?: number;
  /** Which way the edge faces, in degrees. 0 is up, 90 is to the left. @defaultValue 0 */
  angle?: number;
  /** The size of the disc, as a share of the width, from 0.4 to 2. Higher makes a flatter edge. @defaultValue 0.95 */
  radius?: number;
  /** How far the light spreads from the edge, as a share of the height, from 0.05 to 0.8. @defaultValue 0.42 */
  glow?: number;
  /** Whether it is upside down. @defaultValue false */
  flipY?: boolean;
  /** How much film grain covers it, from 0 to 1. At 0 it is smooth. @defaultValue 0.15 */
  grain?: number;
  /** The size of a grain, as a multiple of its natural size, from 0.5 to 4. @defaultValue 1 */
  grainSize?: number;
}

export const ECLIPSE_BACKGROUND_DEFAULTS = {
  accentColor: "var(--primary)",
  backgroundColor: "var(--background)",
  originX: 0.5,
  originY: 0.66,
  angle: 0,
  radius: 0.95,
  glow: 0.42,
  flipY: false,
  grain: 0.15,
  grainSize: 1,
} as const;

/** One lit edge of something very large: a radial gradient behind content. */
export function EclipseBackground({
  className,
  accentColor = ECLIPSE_BACKGROUND_DEFAULTS.accentColor,
  backgroundColor = ECLIPSE_BACKGROUND_DEFAULTS.backgroundColor,
  originX = ECLIPSE_BACKGROUND_DEFAULTS.originX,
  originY = ECLIPSE_BACKGROUND_DEFAULTS.originY,
  angle = ECLIPSE_BACKGROUND_DEFAULTS.angle,
  radius = ECLIPSE_BACKGROUND_DEFAULTS.radius,
  glow = ECLIPSE_BACKGROUND_DEFAULTS.glow,
  flipY = ECLIPSE_BACKGROUND_DEFAULTS.flipY,
  grain = ECLIPSE_BACKGROUND_DEFAULTS.grain,
  grainSize = ECLIPSE_BACKGROUND_DEFAULTS.grainSize,
}: EclipseBackgroundProps) {
  const r = `${radius * 100}cqw`;
  const past = (share: number) => `calc(${r} + ${(glow * share * 100).toFixed(2)}cqh)`;
  const light = (share: number) => mix(accentColor, share, backgroundColor);
  const center = `calc(${percent(originX)} - sin(${angle}deg) * ${r}) calc(${percent(originY)} + cos(${angle}deg) * ${r})`;
  const stops = [
    `${backgroundColor} calc(${r} - 16cqh)`,
    `${light(0.09)} calc(${r} - 1px)`,
    `${mix(accentColor, 0.55, "white")} ${r}`,
    `${accentColor} calc(${r} + 2px)`,
    `${light(0.52)} ${past(0.1)}`,
    `${light(0.24)} ${past(0.3)}`,
    `${light(0.08)} ${past(0.6)}`,
    `${backgroundColor} ${past(1)}`,
  ];
  return (
    <StaticLayer slot="eclipse-background" className={className} background={backgroundColor} flipY={flipY}>
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at ${center} in oklab, ${stops.join(", ")})`,
          maskImage: `radial-gradient(ellipse 58cqw 90cqh at ${percent(originX)} ${percent(originY)}, black, rgb(0 0 0 / 0.75) 30%, rgb(0 0 0 / 0.25) 65%, transparent)`,
        }}
      />
      <Grain amount={grain} size={grainSize} />
    </StaticLayer>
  );
}
