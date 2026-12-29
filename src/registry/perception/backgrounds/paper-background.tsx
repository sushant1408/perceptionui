import { Grain, StaticLayer } from "./kit/static-layer";

export interface PaperBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the paper: any CSS color. @defaultValue "color-mix(in oklab, var(--foreground) 9%, var(--background))" */
  color?: string;
  /** Where the light comes from, in degrees clockwise from the right. 225 is the top left. @defaultValue 225 */
  lightAngle?: number;
  /** How strong the creases are, from 0 to 1. @defaultValue 0.55 */
  relief?: number;
  /** How strong the fine texture of the sheet is, from 0 to 1. @defaultValue 0.4 */
  tooth?: number;
  /** The size of the creased sheet before it repeats, in pixels, from 400 to 2400. @defaultValue 1400 */
  creaseSize?: number;
  /** Whether it is mirrored left to right. @defaultValue false */
  flipX?: boolean;
  /** Whether it is upside down. @defaultValue false */
  flipY?: boolean;
  /** How much film grain covers it, from 0 to 1. At 0 it is smooth. @defaultValue 0 */
  grain?: number;
  /** The size of a grain, as a multiple of its natural size, from 0.5 to 4. @defaultValue 1 */
  grainSize?: number;
}

export const PAPER_BACKGROUND_DEFAULTS = {
  color: "color-mix(in oklab, var(--foreground) 9%, var(--background))",
  lightAngle: 225,
  relief: 0.55,
  tooth: 0.4,
  creaseSize: 1400,
  flipX: false,
  flipY: false,
  grain: 0,
  grainSize: 1,
} as const;

/** A lit sheet as an image: noise is its height, and the light finds the slopes. */
const sheet = (size: number, frequency: string, octaves: number, depth: number, light: number) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'><filter id='p' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='${frequency}' numOctaves='${octaves}' seed='8' stitchTiles='stitch'/><feDiffuseLighting surfaceScale='${depth}' diffuseConstant='.72' lighting-color='white'><feDistantLight azimuth='${light}' elevation='44'/></feDiffuseLighting></filter><rect width='${size}' height='${size}' filter='url(#p)'/></svg>`,
  )}")`;

/** A sheet of paper that has been handled, lit from one side, behind content. */
export function PaperBackground({
  className,
  color = PAPER_BACKGROUND_DEFAULTS.color,
  lightAngle = PAPER_BACKGROUND_DEFAULTS.lightAngle,
  relief = PAPER_BACKGROUND_DEFAULTS.relief,
  tooth = PAPER_BACKGROUND_DEFAULTS.tooth,
  creaseSize = PAPER_BACKGROUND_DEFAULTS.creaseSize,
  flipX = PAPER_BACKGROUND_DEFAULTS.flipX,
  flipY = PAPER_BACKGROUND_DEFAULTS.flipY,
  grain = PAPER_BACKGROUND_DEFAULTS.grain,
  grainSize = PAPER_BACKGROUND_DEFAULTS.grainSize,
}: PaperBackgroundProps) {
  return (
    <StaticLayer slot="paper-background" className={className} background={color} flipX={flipX} flipY={flipY}>
      <div className="absolute inset-0 mix-blend-overlay" style={{ backgroundImage: sheet(1000, ".004 .006", 4, 60, lightAngle), backgroundSize: `${creaseSize}px`, opacity: relief }} />
      <div className="absolute inset-0 mix-blend-overlay" style={{ backgroundImage: sheet(300, ".5 .35", 3, 1.4, lightAngle), opacity: tooth }} />
      <Grain amount={grain} size={grainSize} />
    </StaticLayer>
  );
}
