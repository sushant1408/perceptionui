import { mix } from "./kit/mix";
import { Grain, StaticLayer } from "./kit/static-layer";

export interface QuiltBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** One of the five colors the shapes are cut from: any CSS color. Its tint also backs some patches. @defaultValue "var(--primary)" */
  shape1Color?: string;
  /** The second color shapes are cut from. @defaultValue "oklch(0.69 0.198 38)" */
  shape2Color?: string;
  /** The third color shapes are cut from. @defaultValue "color-mix(in oklab, var(--foreground) 88%, var(--background))" */
  shape3Color?: string;
  /** The fourth color shapes are cut from. @defaultValue "color-mix(in oklab, var(--foreground) 22%, var(--background))" */
  shape4Color?: string;
  /** The fifth color shapes are cut from. @defaultValue "oklch(0.66 0.13 228)" */
  shape5Color?: string;
  /** The color behind it, which the drawing fades into. Match the surface it sits on, like `var(--card)` in a card. @defaultValue "var(--background)" */
  backgroundColor?: string;
  /** The largest a patch gets, in pixels, from 24 to 240. In a smaller area patches shrink to fit. @defaultValue 104 */
  patchSize?: number;
  /** How many patches it runs out from the corner, from 1 to 16. @defaultValue 7 */
  reach?: number;
  /** Which arrangement of patches to show: any whole number. The same number always gives the same one. @defaultValue 1 */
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

export const QUILT_BACKGROUND_DEFAULTS = {
  shape1Color: "var(--primary)",
  shape2Color: "oklch(0.69 0.198 38)",
  shape3Color: "color-mix(in oklab, var(--foreground) 88%, var(--background))",
  shape4Color: "color-mix(in oklab, var(--foreground) 22%, var(--background))",
  shape5Color: "oklch(0.66 0.13 228)",
  backgroundColor: "var(--background)",
  patchSize: 104,
  reach: 7,
  seed: 1,
  flipX: false,
  flipY: false,
  grain: 0,
  grainSize: 1,
} as const;

// Drawn in a patch 10 wide: a quarter round, a half round, a triangle, a leaf, a disc and bars.
const SHAPES = ["M0 0H10A10 10 0 0 1 0 10Z", "M0 0A5 5 0 0 0 10 0Z", "M0 0H10L0 10Z", "M0 0H5A5 5 0 0 1 10 5V10H5A5 5 0 0 1 0 5Z", "M5 1.5a3.5 3.5 0 1 1 0 7a3.5 3.5 0 1 1 0-7Z", "M0 0H2V10H0ZM4 0H6V10H4ZM8 0H10V10H8Z"];

/** A whole number under `from` for a patch, the same every time, so the server and the browser sew the same quilt. */
function pick(col: number, row: number, salt: number, from: number) {
  let hash = Math.imul(col * 374761393 + row * 668265263 + salt * 1274126177, 1103515245);
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  return ((hash ^ (hash >>> 16)) >>> 0) % from;
}

/** Cut-paper shapes on square patches, sewn out from the bottom right corner, behind content. */
export function QuiltBackground({
  className,
  shape1Color = QUILT_BACKGROUND_DEFAULTS.shape1Color,
  shape2Color = QUILT_BACKGROUND_DEFAULTS.shape2Color,
  shape3Color = QUILT_BACKGROUND_DEFAULTS.shape3Color,
  shape4Color = QUILT_BACKGROUND_DEFAULTS.shape4Color,
  shape5Color = QUILT_BACKGROUND_DEFAULTS.shape5Color,
  backgroundColor = QUILT_BACKGROUND_DEFAULTS.backgroundColor,
  patchSize = QUILT_BACKGROUND_DEFAULTS.patchSize,
  reach = QUILT_BACKGROUND_DEFAULTS.reach,
  seed = QUILT_BACKGROUND_DEFAULTS.seed,
  flipX = QUILT_BACKGROUND_DEFAULTS.flipX,
  flipY = QUILT_BACKGROUND_DEFAULTS.flipY,
  grain = QUILT_BACKGROUND_DEFAULTS.grain,
  grainSize = QUILT_BACKGROUND_DEFAULTS.grainSize,
}: QuiltBackgroundProps) {
  const inks = [shape1Color, shape2Color, shape3Color, shape4Color, shape5Color];
  const grounds = [mix("var(--foreground)", 0.05, backgroundColor), mix("var(--foreground)", 0.1, backgroundColor), mix(shape1Color, 0.26, backgroundColor)];
  const cols = Math.ceil(reach);
  const rows = Math.ceil(reach / 0.8);
  const salt = (Math.round(seed) - 1) * 5;
  // Counted from the bottom right corner. Whole patches go missing toward the text, so no shape is ever cut or faded.
  const patches = Array.from({ length: cols * rows }, (_, n) => ({ right: n % cols, up: Math.floor(n / cols) })).filter(
    ({ right, up }) => right + up * 0.8 + pick(9 - right, 9 - up, salt + 5, 20) / 10 < reach,
  );
  return (
    <StaticLayer slot="quilt-background" className={className} background={backgroundColor} flipX={flipX} flipY={flipY}>
      <svg
        className="absolute right-0 bottom-0"
        viewBox={`0 0 ${cols * 10} ${rows * 10}`}
        style={{ width: `calc(min(${patchSize}px, 10.5cqw, 11.5cqh) * ${cols})`, height: `calc(min(${patchSize}px, 10.5cqw, 11.5cqh) * ${rows})` }}
      >
        {patches.map(({ right, up }) => {
          const choose = (offset: number, from: number) => pick(9 - right, 9 - up, salt + offset, from);
          return (
            <g key={`${right}-${up}`} transform={`translate(${(cols - 1 - right) * 10} ${(rows - 1 - up) * 10}) rotate(${choose(1, 4) * 90} 5 5)`}>
              <path d="M0 0H10V10H0Z" style={{ fill: grounds[choose(2, grounds.length)] }} />
              <path d={SHAPES[choose(3, SHAPES.length)]} style={{ fill: inks[choose(4, inks.length)] }} />
            </g>
          );
        })}
      </svg>
      <Grain amount={grain} size={grainSize} even />
    </StaticLayer>
  );
}
