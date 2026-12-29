import { fade } from "./kit/fade";
import { percent } from "./kit/percent";
import { Grain, StaticLayer } from "./kit/static-layer";

export interface MeshBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color at the top: any CSS color. @defaultValue "oklch(0.66 0.13 228)" */
  topColor?: string;
  /** The color at the side, in the middle of the height. @defaultValue "oklch(0.76 0.13 165)" */
  sideColor?: string;
  /** The color in the bottom corner. @defaultValue "oklch(0.69 0.198 38)" */
  bottomColor?: string;
  /** The light color where the others meet. @defaultValue "oklch(0.87 0.13 90)" */
  glowColor?: string;
  /** The color behind it, which the drawing fades into. Match the surface it sits on, like `var(--card)` in a card. @defaultValue "var(--background)" */
  backgroundColor?: string;
  /** How far every color reaches, from 0.5 to 1.6. @defaultValue 1 */
  spread?: number;
  /** How strong the colors are, from 0 to 1. @defaultValue 0.9 */
  strength?: number;
  /** Whether it is mirrored left to right. @defaultValue false */
  flipX?: boolean;
  /** Whether it is upside down. @defaultValue false */
  flipY?: boolean;
  /** How much film grain covers it, from 0 to 1. At 0 it is smooth. @defaultValue 0.25 */
  grain?: number;
  /** The size of a grain, as a multiple of its natural size, from 0.5 to 4. @defaultValue 1 */
  grainSize?: number;
}

export const MESH_BACKGROUND_DEFAULTS = {
  topColor: "oklch(0.66 0.13 228)",
  sideColor: "oklch(0.76 0.13 165)",
  bottomColor: "oklch(0.69 0.198 38)",
  glowColor: "oklch(0.87 0.13 90)",
  backgroundColor: "var(--background)",
  spread: 1,
  strength: 0.9,
  flipX: false,
  flipY: false,
  grain: 0.25,
  grainSize: 1,
} as const;

/** A soft pool of color. It eases out in steps, so it has no visible edge. */
const pool = (color: string, width: number, height: number, at: string) =>
  `radial-gradient(ellipse ${percent(width)} ${percent(height)} at ${at} in oklab, ${[1, 0.86, 0.6, 0.32, 0.11, 0].map((share, i) => `${fade(color, share)} ${i * 20}%`).join(", ")})`;

/** Four soft colors melting into each other from one side, behind content. */
export function MeshBackground({
  className,
  topColor = MESH_BACKGROUND_DEFAULTS.topColor,
  sideColor = MESH_BACKGROUND_DEFAULTS.sideColor,
  bottomColor = MESH_BACKGROUND_DEFAULTS.bottomColor,
  glowColor = MESH_BACKGROUND_DEFAULTS.glowColor,
  backgroundColor = MESH_BACKGROUND_DEFAULTS.backgroundColor,
  spread = MESH_BACKGROUND_DEFAULTS.spread,
  strength = MESH_BACKGROUND_DEFAULTS.strength,
  flipX = MESH_BACKGROUND_DEFAULTS.flipX,
  flipY = MESH_BACKGROUND_DEFAULTS.flipY,
  grain = MESH_BACKGROUND_DEFAULTS.grain,
  grainSize = MESH_BACKGROUND_DEFAULTS.grainSize,
}: MeshBackgroundProps) {
  const pools = [
    pool(glowColor, 0.42 * spread, 0.6 * spread, "78% 54%"),
    pool(bottomColor, 0.62 * spread, 0.72 * spread, "92% 104%"),
    pool(sideColor, 0.44 * spread, 0.62 * spread, "104% 40%"),
    pool(topColor, 0.72 * spread, 0.7 * spread, "72% -8%"),
  ];
  return (
    <StaticLayer slot="mesh-background" className={className} background={backgroundColor} flipX={flipX} flipY={flipY}>
      <div className="absolute inset-0" style={{ background: pools.join(", "), opacity: strength }} />
      <Grain amount={grain} size={grainSize} />
    </StaticLayer>
  );
}
