import { chance } from "./kit/chance";
import { mix } from "./kit/mix";
import { percent } from "./kit/percent";
import { svgUrl } from "./kit/svg-url";
import { Grain, StaticLayer } from "./kit/static-layer";

export interface RidgesBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the furthest ridge: any CSS color. @defaultValue "color-mix(in oklab, oklch(0.8 0.09 55) 62%, var(--background))" */
  farColor?: string;
  /** The color of the closest ridge. The ones between are mixed from the two. @defaultValue "oklch(0.27 0.045 220)" */
  nearColor?: string;
  /** The color behind it, which the drawing fades into. Match the surface it sits on, like `var(--card)` in a card. @defaultValue "var(--background)" */
  backgroundColor?: string;
  /** How many ridges there are, from 2 to 12. @defaultValue 6 */
  ridges?: number;
  /** How far up the furthest ridge stands, as a share of the height, from 0.2 to 1. @defaultValue 0.62 */
  height?: number;
  /** How jagged the ridges are, from 0 (rolling hills) to 1 (peaks). @defaultValue 0.5 */
  roughness?: number;
  /** How much mist gathers at the foot of each ridge, from 0 to 1. @defaultValue 0.55 */
  haze?: number;
  /** Which range to show: any whole number. The same number always gives the same one. @defaultValue 1 */
  seed?: number;
  /** Whether it is mirrored left to right. @defaultValue false */
  flipX?: boolean;
  /** How much film grain covers it, from 0 to 1. At 0 it is smooth. @defaultValue 0.2 */
  grain?: number;
  /** The size of a grain, as a multiple of its natural size, from 0.5 to 4. @defaultValue 1 */
  grainSize?: number;
}

export const RIDGES_BACKGROUND_DEFAULTS = {
  farColor: "color-mix(in oklab, oklch(0.8 0.09 55) 62%, var(--background))",
  nearColor: "oklch(0.27 0.045 220)",
  backgroundColor: "var(--background)",
  ridges: 6,
  height: 0.62,
  roughness: 0.5,
  haze: 0.55,
  seed: 1,
  flipX: false,
  grain: 0.2,
  grainSize: 1,
} as const;

/** One ridge's outline as an image: slow waves for the shape, quicker and smaller ones for the rock. */
function outline(seed: number, ridge: number, roughness: number) {
  const phase = (n: number) => chance(seed, ridge * 9 + n) * Math.PI * 2;
  const points = Array.from({ length: 121 }, (_, i) => {
    const x = (i / 120) * Math.PI * 2;
    const hills = Math.sin(x * (0.8 + chance(seed, ridge * 9 + 8)) + phase(0)) * 0.55 + Math.sin(x * 2.3 + phase(1)) * 0.3;
    // Folded waves come to a point, the way rock does.
    const rock = [3.1, 6.7, 13.9, 27].reduce((sum, rate, n) => sum + (0.5 - Math.abs(Math.sin(x * rate * 0.5 + phase(2 + n)))) / 1.9 ** n, 0);
    return `${i * 10} ${(120 - hills * 70 - rock * 90 * roughness).toFixed(1)}`;
  });
  return svgUrl(1200, 400, `<path d='M0 400L${points.join("L")}L1200 400Z'/>`, "preserveAspectRatio='none'");
}

/** Mountain ridges, each paler than the one in front, behind content. */
export function RidgesBackground({
  className,
  farColor = RIDGES_BACKGROUND_DEFAULTS.farColor,
  nearColor = RIDGES_BACKGROUND_DEFAULTS.nearColor,
  backgroundColor = RIDGES_BACKGROUND_DEFAULTS.backgroundColor,
  ridges = RIDGES_BACKGROUND_DEFAULTS.ridges,
  height = RIDGES_BACKGROUND_DEFAULTS.height,
  roughness = RIDGES_BACKGROUND_DEFAULTS.roughness,
  haze = RIDGES_BACKGROUND_DEFAULTS.haze,
  seed = RIDGES_BACKGROUND_DEFAULTS.seed,
  flipX = RIDGES_BACKGROUND_DEFAULTS.flipX,
  grain = RIDGES_BACKGROUND_DEFAULTS.grain,
  grainSize = RIDGES_BACKGROUND_DEFAULTS.grainSize,
}: RidgesBackgroundProps) {
  const count = Math.max(2, Math.round(ridges));
  return (
    <StaticLayer slot="ridges-background" className={className} background={backgroundColor} flipX={flipX}>
      {Array.from({ length: count }, (_, i) => {
        const near = i / (count - 1);
        const color = mix(nearColor, near ** 1.15, farColor);
        const mist = mix(farColor, haze * (1 - near * 0.75), color);
        return (
          <div
            key={i}
            className="absolute inset-x-0 bottom-0"
            style={{
              height: percent(height * (1 - near * 0.72)),
              background: `linear-gradient(in oklab, ${color} 20%, ${mist} ${percent(0.55 + near * 0.45)})`,
              maskImage: outline(seed, i, roughness),
              maskSize: "100% 100%",
            }}
          />
        );
      })}
      <Grain amount={grain} size={grainSize} />
    </StaticLayer>
  );
}
