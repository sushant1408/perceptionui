import { chance } from "./kit/chance";
import { fade } from "./kit/fade";
import { percent } from "./kit/percent";
import { svgUrl } from "./kit/svg-url";
import { Grain, StaticLayer } from "./kit/static-layer";

export interface LoopsBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the lines: any CSS color. @defaultValue "var(--foreground)" */
  color?: string;
  /** The color of the loops picked out. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** The color behind it, which the drawing fades into. Match the surface it sits on, like `var(--card)` in a card. @defaultValue "var(--background)" */
  backgroundColor?: string;
  /** The size of one tile, in pixels, from 12 to 96. @defaultValue 40 */
  cellSize?: number;
  /** How thick the lines are, as a share of a tile, from 0.02 to 0.5. @defaultValue 0.12 */
  lineWidth?: number;
  /** How opaque the plain lines are, from 0 to 1. @defaultValue 0.16 */
  opacity?: number;
  /** How many of the closed loops are picked out, from 0 to 1. @defaultValue 0.3 */
  accents?: number;
  /** Which path to show: any whole number. The same number always gives the same one. @defaultValue 1 */
  seed?: number;
  /** Where the clearing for text sits across the area, from 0 (left) to 1 (right). @defaultValue 0.5 */
  originX?: number;
  /** Where the clearing sits down the area, from 0 (top) to 1 (bottom). @defaultValue 0.5 */
  originY?: number;
  /** The size of the clearing, as a share of the area, from 0 to 1. At 0 the pattern fills it all. @defaultValue 0.6 */
  clearing?: number;
  /** Whether it is mirrored left to right. @defaultValue false */
  flipX?: boolean;
  /** How much film grain covers it, from 0 to 1. At 0 it is smooth. @defaultValue 0 */
  grain?: number;
  /** The size of a grain, as a multiple of its natural size, from 0.5 to 4. @defaultValue 1 */
  grainSize?: number;
}

export const LOOPS_BACKGROUND_DEFAULTS = {
  color: "var(--foreground)",
  accentColor: "var(--primary)",
  backgroundColor: "var(--background)",
  cellSize: 40,
  lineWidth: 0.12,
  opacity: 0.16,
  accents: 0.3,
  seed: 1,
  originX: 0.5,
  originY: 0.5,
  clearing: 0.6,
  flipX: false,
  grain: 0,
  grainSize: 1,
} as const;

const TILES = 16;

/** Every tile holds two quarter circles, turned one of two ways, so lines always meet. Returns the plain lines and the picked loops as repeating images. */
function trace(seed: number, lineWidth: number, accents: number) {
  // The edges between tiles are numbered: a tile's top edge, then its left one. They wrap, so the pattern repeats.
  const top = (x: number, y: number) => ((y + TILES) % TILES) * TILES + ((x + TILES) % TILES);
  const left = (x: number, y: number) => TILES * TILES + top(x, y);
  const parent = Array.from({ length: TILES * TILES * 2 }, (_, i) => i);
  const find = (edge: number): number => (parent[edge] === edge ? edge : (parent[edge] = find(parent[edge])));
  const arcs = Array.from({ length: TILES * TILES }, (_, i) => {
    const x = i % TILES;
    const y = Math.floor(i / TILES);
    const [a, b, c, d] = [top(x, y), left(x + 1, y), top(x, y + 1), left(x, y)];
    const [px, py] = [x * 10, y * 10];
    return chance(seed, i) < 0.5
      ? [
          { edges: [a, d], path: `M${px + 5} ${py}A5 5 0 0 1 ${px} ${py + 5}` },
          { edges: [b, c], path: `M${px + 10} ${py + 5}A5 5 0 0 0 ${px + 5} ${py + 10}` },
        ]
      : [
          { edges: [a, b], path: `M${px + 5} ${py}A5 5 0 0 0 ${px + 10} ${py + 5}` },
          { edges: [d, c], path: `M${px} ${py + 5}A5 5 0 0 1 ${px + 5} ${py + 10}` },
        ];
  }).flat();
  for (const { edges } of arcs) parent[find(edges[0])] = find(edges[1]);
  const lengths = new Map<number, number>();
  for (const { edges } of arcs) lengths.set(find(edges[0]), (lengths.get(find(edges[0])) ?? 0) + 1);
  // The longest lines run off every side, so only the shorter ones, which close, are picked.
  const picked = (edge: number) => lengths.get(find(edge))! <= 44 && chance(seed + 50, find(edge)) < accents;
  const draw = (chosen: boolean) =>
    svgUrl(TILES * 10, TILES * 10, `<path d='${arcs.filter(({ edges }) => picked(edges[0]) === chosen).map(({ path }) => path).join("")}' fill='none' stroke='black' stroke-width='${(lineWidth * 10).toFixed(2)}'/>`);
  return { plain: draw(false), loops: draw(true) };
}

/** One line that wanders over square tiles and closes into loops, behind content. */
export function LoopsBackground({
  className,
  color = LOOPS_BACKGROUND_DEFAULTS.color,
  accentColor = LOOPS_BACKGROUND_DEFAULTS.accentColor,
  backgroundColor = LOOPS_BACKGROUND_DEFAULTS.backgroundColor,
  cellSize = LOOPS_BACKGROUND_DEFAULTS.cellSize,
  lineWidth = LOOPS_BACKGROUND_DEFAULTS.lineWidth,
  opacity = LOOPS_BACKGROUND_DEFAULTS.opacity,
  accents = LOOPS_BACKGROUND_DEFAULTS.accents,
  seed = LOOPS_BACKGROUND_DEFAULTS.seed,
  originX = LOOPS_BACKGROUND_DEFAULTS.originX,
  originY = LOOPS_BACKGROUND_DEFAULTS.originY,
  clearing = LOOPS_BACKGROUND_DEFAULTS.clearing,
  flipX = LOOPS_BACKGROUND_DEFAULTS.flipX,
  grain = LOOPS_BACKGROUND_DEFAULTS.grain,
  grainSize = LOOPS_BACKGROUND_DEFAULTS.grainSize,
}: LoopsBackgroundProps) {
  const { plain, loops } = trace(seed, lineWidth, accents);
  const tile = { maskSize: `${cellSize * TILES}px`, maskPosition: "center" };
  const clear = clearing > 0 ? `radial-gradient(ellipse ${percent(clearing)} ${percent(clearing)} at ${percent(originX)} ${percent(originY)}, transparent 45%, black)` : "linear-gradient(black, black)";
  return (
    <StaticLayer slot="loops-background" className={className} background={backgroundColor} flipX={flipX}>
      <div className="absolute inset-0" style={{ maskImage: clear }}>
        <div className="absolute inset-0" style={{ background: fade(color, opacity), maskImage: plain, ...tile }} />
        <div className="absolute inset-0" style={{ background: accentColor, maskImage: loops, ...tile }} />
      </div>
      <Grain amount={grain} size={grainSize} even />
    </StaticLayer>
  );
}
