import { chance } from "./kit/chance";
import { svgUrl } from "./kit/svg-url";
import { Grain, StaticLayer } from "./kit/static-layer";

export interface WashBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the largest wash: any CSS color. @defaultValue "oklch(0.64 0.12 225)" */
  firstColor?: string;
  /** The color of the second wash. @defaultValue "oklch(0.72 0.15 45)" */
  secondColor?: string;
  /** The color of the third wash. @defaultValue "oklch(0.75 0.12 150)" */
  thirdColor?: string;
  /** The color behind it, which the drawing fades into. Match the surface it sits on, like `var(--card)` in a card. @defaultValue "var(--background)" */
  backgroundColor?: string;
  /** The size of the washes, from 0.4 to 2. @defaultValue 1 */
  size?: number;
  /** How far the paint wanders at its edges, from 0 to 1. @defaultValue 0.5 */
  bleed?: number;
  /** How much darker the paint dries at its edges, from 0 to 1. @defaultValue 0.6 */
  rim?: number;
  /** How strong the paint is, from 0 to 1. @defaultValue 0.85 */
  opacity?: number;
  /** Which painting to show: any whole number. The same number always gives the same one. @defaultValue 1 */
  seed?: number;
  /** Whether it is mirrored left to right. @defaultValue false */
  flipX?: boolean;
  /** Whether it is upside down. @defaultValue false */
  flipY?: boolean;
  /** How much film grain covers it, from 0 to 1. At 0 it is smooth. @defaultValue 0 */
  grain?: number;
  /** The size of a grain, as a multiple of its natural size, from 0.5 to 4. @defaultValue 1 */
  grainSize?: number;
}

export const WASH_BACKGROUND_DEFAULTS = {
  firstColor: "oklch(0.64 0.12 225)",
  secondColor: "oklch(0.72 0.15 45)",
  thirdColor: "oklch(0.75 0.12 150)",
  backgroundColor: "var(--background)",
  size: 1,
  bleed: 0.5,
  rim: 0.6,
  opacity: 0.85,
  seed: 1,
  flipX: false,
  flipY: false,
  grain: 0,
  grainSize: 1,
} as const;

/** One pool of paint as an image: a disc pushed about by noise, thinner inside than at its rim, with the pigment settling unevenly. */
const paint = (seed: number, bleed: number, rim: number) =>
  svgUrl(
    600,
    600,
    `<filter id='w' filterUnits='userSpaceOnUse' x='0' y='0' width='600' height='600' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='.006' numOctaves='3' seed='${seed}' result='n'/><feDisplacementMap in='SourceGraphic' in2='n' scale='${(bleed * 420).toFixed(0)}' xChannelSelector='R' yChannelSelector='G' result='d'/><feGaussianBlur in='d' stdDeviation='1.1' result='e'/><feGaussianBlur in='d' stdDeviation='13' result='b'/><feComposite in='e' in2='b' operator='arithmetic' k1='${(-rim).toFixed(2)}' k2='1' result='r'/><feTurbulence type='fractalNoise' baseFrequency='.012' numOctaves='4' seed='${seed + 7}'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.3 0 0 0 .2' result='g'/><feComposite in='r' in2='g' operator='in'/></filter><g filter='url(#w)'><circle cx='300' cy='300' r='190'/></g>`,
  );

/** Watercolor pooled on paper, dried darker at its edges, behind content. */
export function WashBackground({
  className,
  firstColor = WASH_BACKGROUND_DEFAULTS.firstColor,
  secondColor = WASH_BACKGROUND_DEFAULTS.secondColor,
  thirdColor = WASH_BACKGROUND_DEFAULTS.thirdColor,
  backgroundColor = WASH_BACKGROUND_DEFAULTS.backgroundColor,
  size = WASH_BACKGROUND_DEFAULTS.size,
  bleed = WASH_BACKGROUND_DEFAULTS.bleed,
  rim = WASH_BACKGROUND_DEFAULTS.rim,
  opacity = WASH_BACKGROUND_DEFAULTS.opacity,
  seed = WASH_BACKGROUND_DEFAULTS.seed,
  flipX = WASH_BACKGROUND_DEFAULTS.flipX,
  flipY = WASH_BACKGROUND_DEFAULTS.flipY,
  grain = WASH_BACKGROUND_DEFAULTS.grain,
  grainSize = WASH_BACKGROUND_DEFAULTS.grainSize,
}: WashBackgroundProps) {
  // The seed also moves each pool a little, so a new number is a new painting.
  const nudge = (n: number) => (chance(seed, n) - 0.5) * 12;
  const pools = [
    { color: firstColor, x: 80, y: 34, width: 96 },
    { color: secondColor, x: 97, y: 74, width: 78 },
    { color: thirdColor, x: 66, y: 88, width: 62 },
  ];
  return (
    <StaticLayer slot="wash-background" className={className} background={backgroundColor} flipX={flipX} flipY={flipY}>
      {pools.map((pool, i) => (
        <div
          key={i}
          className="absolute aspect-square -translate-1/2"
          style={{
            left: `${(pool.x + nudge(i * 2)).toFixed(2)}%`,
            top: `${(pool.y + nudge(i * 2 + 1)).toFixed(2)}%`,
            width: `min(${(pool.width * size * 0.75).toFixed(2)}cqw, ${(pool.width * size * 1.3).toFixed(2)}cqh)`,
            background: pool.color,
            opacity,
            maskImage: paint(Math.round(seed) * 5 + i, bleed, rim),
            maskSize: "100% 100%",
          }}
        />
      ))}
      <Grain amount={grain} size={grainSize} />
    </StaticLayer>
  );
}
