import { chance } from "./kit/chance";
import { percent } from "./kit/percent";
import { svgUrl } from "./kit/svg-url";
import { Grain, StaticLayer } from "./kit/static-layer";

export interface TerrazzoBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the first chips: any CSS color. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** The color of the second chips. @defaultValue "oklch(0.7 0.13 40)" */
  secondaryColor?: string;
  /** The color of the third chips. @defaultValue "oklch(0.55 0.06 215)" */
  tertiaryColor?: string;
  /** The color of the plain chips, the most common ones. @defaultValue "color-mix(in oklab, var(--foreground) 34%, var(--background))" */
  color?: string;
  /** The color of the floor the chips are set in. @defaultValue "color-mix(in oklab, var(--foreground) 4%, var(--background))" */
  backgroundColor?: string;
  /** The size of the pattern, as a multiple of its natural size, from 0.4 to 3. @defaultValue 1 */
  scale?: number;
  /** How big the chips are for the space they have, from 0.1 to 1. @defaultValue 0.55 */
  chipSize?: number;
  /** How many of the places for a chip have one, from 0 to 1. @defaultValue 0.8 */
  density?: number;
  /** Which floor to show: any whole number. The same number always gives the same one. @defaultValue 1 */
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

export const TERRAZZO_BACKGROUND_DEFAULTS = {
  accentColor: "var(--primary)",
  secondaryColor: "oklch(0.7 0.13 40)",
  tertiaryColor: "oklch(0.55 0.06 215)",
  color: "color-mix(in oklab, var(--foreground) 34%, var(--background))",
  backgroundColor: "color-mix(in oklab, var(--foreground) 4%, var(--background))",
  scale: 1,
  chipSize: 0.55,
  density: 0.8,
  seed: 1,
  originX: 0.5,
  originY: 0.5,
  clearing: 0.6,
  flipX: false,
  grain: 0,
  grainSize: 1,
} as const;

const TILE = 640;
const PLACES = 16;

/** The chips of one color as a repeating image. A chip near an edge is drawn on both sides, so no seam shows. */
function chips(which: number, seed: number, chipSize: number, density: number) {
  const step = TILE / PLACES;
  let path = "";
  for (let i = 0; i < PLACES * PLACES; i++) {
    const roll = (n: number) => chance(seed, i * 16 + n);
    // Half the chips are plain, and the rest share the three colors.
    const color = roll(0) < 0.5 ? 3 : Math.floor(roll(1) * 3);
    if (color !== which || roll(2) > density) continue;
    const x = ((i % PLACES) + 0.5 + (roll(3) - 0.5) * 0.7) * step;
    const y = (Math.floor(i / PLACES) + 0.5 + (roll(4) - 0.5) * 0.7) * step;
    const radius = step * chipSize * (0.35 + roll(5) ** 2 * 0.95);
    const corners = 4 + Math.floor(roll(6) * 4);
    const turn = roll(7) * Math.PI;
    const points = Array.from({ length: corners }, (_, n) => {
      const at = ((n + (roll(8 + n) - 0.5) * 0.55) / corners) * Math.PI * 2;
      return [Math.cos(at) * radius, Math.sin(at) * radius * (0.55 + roll(15) * 0.4)];
    }).map(([a, b]) => [a * Math.cos(turn) - b * Math.sin(turn), a * Math.sin(turn) + b * Math.cos(turn)]);
    for (const [dx, dy] of [-TILE, 0, TILE].flatMap((dx) => [-TILE, 0, TILE].map((dy) => [dx, dy]))) {
      if (x + dx < -step || x + dx > TILE + step || y + dy < -step || y + dy > TILE + step) continue;
      path += `M${points.map(([a, b]) => `${Math.round(x + dx + a)} ${Math.round(y + dy + b)}`).join("L")}Z`;
    }
  }
  return svgUrl(TILE, TILE, `<path d='${path}' stroke='black' stroke-width='1.5' stroke-linejoin='round'/>`);
}

/** Polished floor with chips of colored stone, leaving room in the middle for content. */
export function TerrazzoBackground({
  className,
  accentColor = TERRAZZO_BACKGROUND_DEFAULTS.accentColor,
  secondaryColor = TERRAZZO_BACKGROUND_DEFAULTS.secondaryColor,
  tertiaryColor = TERRAZZO_BACKGROUND_DEFAULTS.tertiaryColor,
  color = TERRAZZO_BACKGROUND_DEFAULTS.color,
  backgroundColor = TERRAZZO_BACKGROUND_DEFAULTS.backgroundColor,
  scale = TERRAZZO_BACKGROUND_DEFAULTS.scale,
  chipSize = TERRAZZO_BACKGROUND_DEFAULTS.chipSize,
  density = TERRAZZO_BACKGROUND_DEFAULTS.density,
  seed = TERRAZZO_BACKGROUND_DEFAULTS.seed,
  originX = TERRAZZO_BACKGROUND_DEFAULTS.originX,
  originY = TERRAZZO_BACKGROUND_DEFAULTS.originY,
  clearing = TERRAZZO_BACKGROUND_DEFAULTS.clearing,
  flipX = TERRAZZO_BACKGROUND_DEFAULTS.flipX,
  grain = TERRAZZO_BACKGROUND_DEFAULTS.grain,
  grainSize = TERRAZZO_BACKGROUND_DEFAULTS.grainSize,
}: TerrazzoBackgroundProps) {
  const clear = clearing > 0 ? `radial-gradient(ellipse ${percent(clearing)} ${percent(clearing)} at ${percent(originX)} ${percent(originY)}, transparent 45%, black)` : "linear-gradient(black, black)";
  return (
    <StaticLayer slot="terrazzo-background" className={className} background={backgroundColor} flipX={flipX}>
      <div className="absolute inset-0" style={{ maskImage: clear }}>
        {[accentColor, secondaryColor, tertiaryColor, color].map((chip, i) => (
          <div key={i} className="absolute inset-0" style={{ background: chip, maskImage: chips(i, seed, chipSize, density), maskSize: `${TILE * scale}px`, maskPosition: "center" }} />
        ))}
      </div>
      <Grain amount={grain} size={grainSize} even />
    </StaticLayer>
  );
}
