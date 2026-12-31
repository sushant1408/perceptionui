import { GRADIENT_BACKGROUND_DEFAULTS, type GradientPool } from "@/registry/perception/ui/gradient-background";

/** `mesh` places colors anywhere; the others run them along a line, out from a center, or around one. */
export const TYPES = ["mesh", "linear", "radial", "conic"] as const;
export type GradientType = (typeof TYPES)[number];

/** A color, with its place in a mesh and its stop along every other type, so changing type keeps both. */
export type Pool = Required<GradientPool> & { stop: number };

/** A gradient as the generator edits it. Pool colors are hex; the background can also follow the theme. */
export type Gradient = {
  type: GradientType;
  /** Which way a linear gradient runs, or where a conic one starts, in degrees clockwise from the top. */
  angle: number;
  /** Where a radial or conic gradient is centered, as percentages of the area. */
  centerX: number;
  centerY: number;
  pools: Pool[];
  backgroundColor: string;
  softness: number;
  grain: number;
  grainSize: number;
};

/** The background that takes the theme's own color. */
export const THEME_BACKGROUND = GRADIENT_BACKGROUND_DEFAULTS.backgroundColor;

export const MAX_POOLS = 8;

/** What each number can be. A shared link is held to these too. */
export const LIMITS = {
  x: [-25, 125],
  y: [-25, 125],
  width: [10, 160],
  height: [10, 160],
  strength: [5, 100],
  stop: [0, 100],
  angle: [0, 360],
  centerX: [-25, 125],
  centerY: [-25, 125],
  softness: [0.1, 1],
  grain: [0, 1],
  grainSize: [0.5, 4],
} as const;

export const clampTo = (key: keyof typeof LIMITS, value: number) => Math.min(LIMITS[key][1], Math.max(LIMITS[key][0], value));

/** Stops spaced evenly from start to end. */
export const evenStop = (index: number, count: number) => (count === 1 ? 0 : Math.round((index / (count - 1)) * 100));

/** A place around the edge, for a color that has only had a stop. */
const placeAround = (index: number, count: number) => {
  const turn = (index / count) * Math.PI * 2;
  return { x: Math.round(50 + Math.cos(turn) * 48), y: Math.round(50 + Math.sin(turn) * 48), width: 62, height: 70, strength: 100 };
};

const UNTURNED = { angle: 135, centerX: 50, centerY: 50 };

/** A mesh from its pools, with everything another type would need filled in. */
export const meshOf = (pools: readonly GradientPool[], rest: Partial<Gradient> = {}): Gradient => ({
  ...GRADIENT_BACKGROUND_DEFAULTS,
  type: "mesh",
  ...UNTURNED,
  ...rest,
  pools: pools.map((pool, index) => ({ strength: 100, ...pool, stop: evenStop(index, pools.length) })),
});

/** A linear, radial or conic gradient from its stops, smooth unless told otherwise. */
export const stopsOf = (type: Exclude<GradientType, "mesh">, stops: readonly (readonly [color: string, stop: number])[], rest: Partial<Gradient> = {}): Gradient => ({
  ...GRADIENT_BACKGROUND_DEFAULTS,
  type,
  ...UNTURNED,
  grain: 0,
  ...rest,
  pools: stops.map(([color, stop], index) => ({ color, stop, ...placeAround(index, stops.length) })),
});

/** The near black that glowing colors are made for, whatever the theme. */
export const NIGHT = "#0e0f0c";

/** What the generator opens with. Its background is its own, so it looks the same in either theme. */
export const DEFAULT_GRADIENT: Gradient = meshOf(GRADIENT_BACKGROUND_DEFAULTS.pools, { backgroundColor: NIGHT });

/** Nothing yet: no colors, no turn, no grain. Where building one from scratch starts. */
export const blankOf = (type: GradientType): Gradient => ({ type, angle: 0, centerX: 50, centerY: 50, pools: [], backgroundColor: THEME_BACKGROUND, softness: 1, grain: 0, grainSize: 1 });

/** The colors in the order a gradient passes through them. A lone color is its own start and end. */
export function stopsInOrder(pools: readonly Pool[]) {
  const stops = pools.map(({ color, stop }) => ({ color, stop })).sort((a, b) => a.stop - b.stop);
  return stops.length === 1 ? [{ ...stops[0], stop: 0 }, { ...stops[0], stop: 100 }] : stops;
}

/** Where a new stop has room: the start, then the far end, then the middle of the widest gap. */
export function roomyStop(pools: readonly Pool[]) {
  if (pools.length === 0) return 0;
  if (pools.length === 1) return pools[0].stop < 50 ? 100 : 0;
  const stops = [0, ...pools.map((pool) => pool.stop).sort((a, b) => a - b), 100];
  const gaps = stops.slice(1).map((stop, index) => ({ size: stop - stops[index], middle: Math.round((stop + stops[index]) / 2) }));
  return gaps.reduce((widest, gap) => (gap.size > widest.size ? gap : widest)).middle;
}

const VERSION = "1";
const THEME = "theme";
const HEX = /^[0-9a-f]{6}$/;
const isNumber = (text: string) => /^-?\d{1,3}$/.test(text);

/**
 * A gradient as one short word for an address. A mesh is the version, background, softness, grain and grain
 * size, then each pool from the back. Any other type is the version, type, angle, center, grain and grain
 * size, then each stop. It uses only characters an address never escapes.
 */
export function encodeGradient({ type, angle, centerX, centerY, pools, backgroundColor, softness, grain, grainSize }: Gradient): string {
  const hundredths = (value: number) => Math.round(value * 100);
  if (type !== "mesh") {
    const head = [VERSION, type, ...[angle, centerX, centerY].map(Math.round), hundredths(grain), hundredths(grainSize)];
    return [head, ...pools.map(({ stop, color }) => [Math.round(stop), color.slice(1)])].map((part) => part.join(".")).join("_");
  }
  const head = [VERSION, backgroundColor === THEME_BACKGROUND ? THEME : backgroundColor.slice(1), ...[softness, grain, grainSize].map(hundredths)];
  const rest = pools.map(({ x, y, width, height, strength, color }) => [...[x, y, width, height, strength].map(Math.round), color.slice(1)]);
  return [head, ...rest].map((part) => part.join(".")).join("_");
}

/** The gradient in an address, or null when it isn't one. Numbers out of range are brought into it. */
export function decodeGradient(code: string | null | undefined): Gradient | null {
  if (!code || code.length > 400) return null;
  const [head, ...rest] = code.toLowerCase().split("_").map((part) => part.split("."));
  if (head[0] !== VERSION || rest.length > MAX_POOLS) return null;
  const type = TYPES.find((name) => name !== "mesh" && name === head[1]);
  if (type && type !== "mesh") {
    if (head.length !== 7 || !head.slice(2).every(isNumber) || !rest.every((part) => part.length === 2 && isNumber(part[0]) && HEX.test(part[1]))) return null;
    return stopsOf(
      type,
      rest.map(([stop, color]) => [`#${color}`, clampTo("stop", Number(stop))]),
      {
        angle: clampTo("angle", Number(head[2])),
        centerX: clampTo("centerX", Number(head[3])),
        centerY: clampTo("centerY", Number(head[4])),
        grain: clampTo("grain", Number(head[5]) / 100),
        grainSize: clampTo("grainSize", Number(head[6]) / 100),
      },
    );
  }
  if (head.length !== 5) return null;
  if (rest.some((part) => part.length !== 6)) return null;
  const background = head[1];
  const colors = rest.map((part) => part[5]);
  if (![...colors, ...(background === THEME ? [] : [background])].every((color) => HEX.test(color))) return null;
  if (![...head.slice(2), ...rest.flatMap((part) => part.slice(0, 5))].every(isNumber)) return null;
  return meshOf(
    rest.map(([x, y, width, height, strength, color]) => ({
      x: clampTo("x", Number(x)),
      y: clampTo("y", Number(y)),
      width: clampTo("width", Number(width)),
      height: clampTo("height", Number(height)),
      strength: clampTo("strength", Number(strength)),
      color: `#${color}`,
    })),
    {
      // A mesh's link leaves out its angle. An empty one is still at zero.
      ...(rest.length === 0 && { angle: 0 }),
      backgroundColor: background === THEME ? THEME_BACKGROUND : `#${background}`,
      softness: clampTo("softness", Number(head[2]) / 100),
      grain: clampTo("grain", Number(head[3]) / 100),
      grainSize: clampTo("grainSize", Number(head[4]) / 100),
    },
  );
}

/** Red, green and blue from 0 to 255, from a six digit hex. */
export const channels = (hex: string) => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16)) as [number, number, number];
