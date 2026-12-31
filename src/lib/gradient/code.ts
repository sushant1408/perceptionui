import { falloff } from "@/registry/perception/backgrounds/kit/falloff";
import { percent } from "@/registry/perception/backgrounds/kit/percent";
import { NOISE } from "@/registry/perception/backgrounds/kit/static-layer";
import { channels, DEFAULT_GRADIENT, stopsInOrder, type Gradient, type Pool, THEME_BACKGROUND } from "./model";

const short = (value: number) => Number(value.toFixed(3));

/** A linear, radial or conic gradient as CSS. OKLab keeps the colors in between as clear as the ones picked. */
export function toCssGradient({ type, angle, centerX, centerY, pools }: Pick<Gradient, "type" | "angle" | "centerX" | "centerY" | "pools">): string {
  const line = {
    mesh: "",
    linear: `${angle}deg in oklab`,
    radial: `circle at ${centerX}% ${centerY}% in oklab`,
    conic: `from ${angle}deg at ${centerX}% ${centerY}% in oklab`,
  }[type];
  return `${type}-gradient(${[line, ...stopsInOrder(pools).map(({ color, stop }) => `${color} ${stop}%`)].join(", ")})`;
}

/** What GradientBackground needs to draw it. */
export const toProps = (gradient: Gradient) => {
  const { type, pools, backgroundColor, softness, grain, grainSize } = gradient;
  // With no colors yet there is no gradient to write, only what is behind one.
  return type === "mesh" || pools.length === 0 ? { pools, backgroundColor, softness, grain, grainSize } : { gradient: toCssGradient(gradient), grain, grainSize };
};

/** The gradient as the GradientBackground component, with only what differs from its defaults. */
export function toReact(gradient: Gradient): string {
  const isMesh = gradient.type === "mesh";
  const pools = gradient.pools.map(({ color, x, y, width, height, strength }) =>
    `    { color: "${color}", x: ${x}, y: ${y}, width: ${width}, height: ${height}${strength === 100 ? "" : `, strength: ${strength}`} },`,
  );
  const props = [
    ...(!isMesh || gradient.backgroundColor === THEME_BACKGROUND ? [] : [`  backgroundColor="${gradient.backgroundColor}"`]),
    ...(["softness", "grain", "grainSize"] as const).filter((key) => (isMesh || key !== "softness") && gradient[key] !== DEFAULT_GRADIENT[key]).map((key) => `  ${key}={${short(gradient[key])}}`),
  ];
  const colors = isMesh ? ["  pools={[", ...pools, "  ]}"] : [`  gradient="${toCssGradient(gradient)}"`];
  return ["<GradientBackground", ...colors, ...props, "/>"].join("\n");
}

const layer = ({ color, x, y, width, height, strength }: Pool, softness: number) => {
  const stops = falloff(softness).map(([share, at]) => `rgb(${channels(color).join(" ")} / ${short((share * strength) / 100)}) ${percent(at)}`);
  return `    radial-gradient(ellipse ${width}% ${height}% at ${x}% ${y}%, ${stops.join(", ")})`;
};

/**
 * The gradient as plain CSS for a `.gradient` element. `themeColor` stands in where the page has no
 * `--background` of its own.
 */
export function toCss(gradient: Gradient, themeColor: string): string {
  const { type, pools, backgroundColor, softness, grain, grainSize } = gradient;
  const background = backgroundColor === THEME_BACKGROUND ? `var(--background, ${themeColor})` : backgroundColor;
  const lines = [
    ".gradient {",
    ...(grain > 0 ? ["  position: relative;", "  isolation: isolate;"] : []),
    ...(type === "mesh"
      ? [`  background-color: ${background};`, "  background-image:", `${pools.map((pool) => layer(pool, softness)).reverse().join(",\n")};`]
      : [`  background-image: ${toCssGradient(gradient)};`]),
    "}",
  ];
  if (grain > 0) {
    lines.push(
      "",
      "/* Film grain, over the colors and under your content. */",
      ".gradient::before {",
      '  content: "";',
      "  position: absolute;",
      "  inset: 0;",
      "  z-index: -1;",
      "  border-radius: inherit;",
      "  pointer-events: none;",
      "  mix-blend-mode: overlay;",
      `  opacity: ${short(grain)};`,
      `  background-image: ${NOISE};`,
      `  background-size: ${256 * grainSize}px;`,
      "}",
    );
  }
  return lines.join("\n");
}
