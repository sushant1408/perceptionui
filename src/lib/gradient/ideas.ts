import { formatColor, parseColor } from "@/registry/perception/lib/color";
import { clampTo, DEFAULT_GRADIENT, type Gradient, type GradientType, meshOf, NIGHT, type Pool, roomyStop, stopsOf } from "./model";

type Random = () => number;
const between = (random: Random, from: number, to: number) => from + random() * (to - from);
const pick = <T>(random: Random, list: readonly T[]) => list[Math.floor(random() * list.length)];

/** Where the pools gather. Most leave one side quiet, which is where the words go. */
const GATHERINGS: ((share: number) => [number, number])[] = [
  (share) => [96, share * 110 - 5],
  (share) => [4, share * 110 - 5],
  (share) => [share * 110 - 5, 2],
  (share) => [share * 110 - 5, 100],
  // Around the top right corner, and around the bottom left.
  (share) => [50 + share * 55, share * 60 - 8],
  (share) => [share * 55 - 5, 48 + share * 60],
  // All the way around the edge.
  (share) => [50 + Math.cos(share * Math.PI * 2) * 52, 50 + Math.sin(share * Math.PI * 2) * 52],
];

export type Place = Pick<Pool, "x" | "y" | "width" | "height">;

/** New places for this many pools, gathered along a side, a corner or the whole edge. */
export function shuffledPlaces(count: number, random: Random = Math.random): Place[] {
  const gather = pick(random, GATHERINGS);
  return Array.from({ length: count }, (_, index) => {
    const [x, y] = gather((index + between(random, 0.15, 0.85)) / count);
    return {
      // Adding 0 turns a rounded -0 into 0.
      x: Math.round(clampTo("x", x + between(random, -10, 10))) + 0,
      y: Math.round(clampTo("y", y + between(random, -10, 10))) + 0,
      width: Math.round(between(random, 38, 80)),
      height: Math.round(between(random, 45, 90)),
    };
  });
}

/** How far around the color wheel each color sits from the first. */
const SCHEMES = [
  [0, 32, 64, -28],
  [0, 30, 165, 195],
  [0, 48, 200, 24],
  [0, -36, 150, 120],
] as const;

/** Violet is where generated gradients all end up, so a hue that lands there moves to the nearer side. */
const awayFromViolet = (hue: number) => {
  const turn = ((hue % 360) + 360) % 360;
  if (turn <= 265 || turn >= 345) return turn;
  return turn < 305 ? 255 : 352;
};

/** This many colors that belong together, with one of them light. */
export function shuffledColors(count: number, random: Random = Math.random): string[] {
  const first = random() * 360;
  const scheme = pick(random, SCHEMES);
  const glow = Math.floor(random() * count);
  return Array.from({ length: count }, (_, index) => {
    const hue = awayFromViolet(first + scheme[index % scheme.length] + between(random, -8, 8));
    const [lightness, chroma] = index === glow ? [between(random, 0.84, 0.92), between(random, 0.08, 0.14)] : [between(random, 0.58, 0.78), between(random, 0.12, 0.19)];
    return formatColor(parseColor(`oklch(${lightness.toFixed(3)} ${chroma.toFixed(3)} ${hue.toFixed(1)})`)!, "hex");
  });
}

/** A new direction and center for a linear, radial or conic gradient. */
export const shuffledLine = (random: Random = Math.random) => ({
  angle: (Math.round(random() * 24) * 15) % 360,
  centerX: Math.round(between(random, 0, 100)),
  centerY: Math.round(between(random, 0, 100)),
});

/** A new color to add to these: in the middle, or wherever `part` puts it. */
export const newPool = (pools: readonly Pool[], part: Partial<Pool> = {}): Pool => ({ color: shuffledColors(1)[0], x: 50, y: 50, width: 60, height: 70, strength: 100, stop: roomyStop(pools), ...part });

const pool = (color: string, x: number, y: number, width: number, height: number, strength = 100) => ({ color, x, y, width, height, strength });

export type Idea = { name: string; gradient: Gradient };
const idea = (name: string, gradient: Gradient): Idea => ({ name, gradient });

/** Gradients to start from, by type. Each has its own background, so none change with the theme. Half the meshes have grain; everything else is smooth. */
export const IDEAS: Record<GradientType, Idea[]> = {
  mesh: [
    idea("Shoreline", DEFAULT_GRADIENT),
    idea("Embers", meshOf([pool("#b3261e", 50, 112, 95, 62), pool("#f0672d", 34, 108, 58, 48), pool("#ffd48a", 58, 110, 40, 34)], { backgroundColor: NIGHT })),
    idea("Meadow", meshOf([pool("#1f8a70", -4, 8, 70, 78), pool("#9bd34b", 22, -8, 58, 62), pool("#f3f0a0", 2, 34, 34, 42, 90)], { backgroundColor: NIGHT })),
    idea("Lagoon", meshOf([pool("#0c4a6e", 50, 0, 110, 92), pool("#1597a5", 82, 16, 62, 66), pool("#a7ecd9", 100, -6, 46, 52)], { backgroundColor: "#06202e", grain: 0.35 })),
    idea("Apricot", meshOf([pool("#f7b38c", 0, 0, 82, 88), pool("#f28a9b", 104, 24, 64, 78), pool("#fbe3a6", 46, 108, 78, 66), pool("#8fc7d6", 104, 104, 48, 56)], { backgroundColor: "#fdf4e9", grain: 0.2 })),
    idea("Signal", meshOf([pool("#2456d6", 104, 50, 52, 96), pool("#c8f560", 92, 50, 26, 62), pool("#ffffff", 101, 50, 14, 34, 90)], { backgroundColor: NIGHT, softness: 0.8, grain: 0.4 })),
    idea("Porcelain", meshOf([pool("#bcd9e8", 100, 0, 80, 90), pool("#f6d7c8", 0, 100, 80, 80), pool("#dfeadf", 90, 100, 60, 60)], { backgroundColor: "#f8f7f3", grain: 0 })),
    idea("Kelp", meshOf([pool("#0f5c4c", 100, 100, 100, 100), pool("#3fae7a", 104, 70, 54, 62), pool("#d9f29b", 108, 100, 40, 46)], { backgroundColor: "#071a16", grain: 0 })),
    idea("Peach", meshOf([pool("#ff9a76", 100, 20, 80, 90), pool("#ffd9a0", 70, 104, 80, 70), pool("#ff6f7d", 108, 88, 50, 60)], { backgroundColor: "#fff3e6", grain: 0 })),
    idea("Glacier", meshOf([pool("#2a7fb8", 0, 0, 90, 100), pool("#7fd0e0", 40, -6, 66, 70), pool("#eefaf8", 14, 40, 40, 44, 85)], { backgroundColor: "#0a2233", grain: 0 })),
    idea("Marigold", meshOf([pool("#f6a821", 50, 108, 110, 70), pool("#fde08a", 50, 104, 60, 44)], { backgroundColor: "#fffaf0", grain: 0 })),
    idea("Horizon", meshOf([pool("#e4572e", 50, 78, 130, 34), pool("#f9c784", 50, 86, 100, 20), pool("#17476b", 50, 0, 130, 70)], { backgroundColor: "#0d1b2a", grain: 0 })),
  ],
  linear: [
    idea("Dusk", stopsOf("linear", [["#0b3d5c", 0], ["#d9736a", 62], ["#f7cf9b", 100]], { angle: 180 })),
    idea("Mint", stopsOf("linear", [["#d8f5e3", 0], ["#6fcfa8", 100]])),
    idea("Ember", stopsOf("linear", [["#7a1420", 0], ["#ef5b2b", 60], ["#ffc46b", 100]], { angle: 45 })),
    idea("Sky", stopsOf("linear", [["#3d8fd1", 0], ["#cfeaf5", 100]], { angle: 180 })),
    idea("Lemon", stopsOf("linear", [["#f7f3a1", 0], ["#a9d94e", 100]], { angle: 90 })),
    idea("Slate", stopsOf("linear", [["#101418", 0], ["#46525c", 100]])),
    idea("Reef", stopsOf("linear", [["#06363d", 0], ["#1f9d94", 55], ["#c9f2d0", 100]], { angle: 120 })),
    idea("Sorbet", stopsOf("linear", [["#ff8a7a", 0], ["#ffc58f", 50], ["#fff0c2", 100]], { angle: 60 })),
    idea("Pine", stopsOf("linear", [["#0b2a20", 0], ["#3f7d54", 100]], { angle: 0 })),
    idea("Denim", stopsOf("linear", [["#132c4c", 0], ["#4f86b8", 70], ["#c4dcea", 100]], { angle: 160 })),
    idea("Linen", stopsOf("linear", [["#faf6ec", 0], ["#e2d3b8", 100]], { angle: 180 })),
    idea("Stripes", stopsOf("linear", [["#0e5a63", 0], ["#0e5a63", 33], ["#f2b84b", 33], ["#f2b84b", 67], ["#f4ead2", 67], ["#f4ead2", 100]], { angle: 120 })),
  ],
  radial: [
    idea("Sun", stopsOf("radial", [["#fff1b8", 0], ["#f9a03f", 38], ["#c8402f", 100]], { centerY: 100 })),
    idea("Pool", stopsOf("radial", [["#bdf0e6", 0], ["#2a9dab", 50], ["#0a3a52", 100]], { centerX: 75, centerY: 20 })),
    idea("Spotlight", stopsOf("radial", [["#47525a", 0], ["#0d1013", 75]], { centerY: 0 })),
    idea("Blush", stopsOf("radial", [["#fff6ee", 0], ["#f7b5a4", 100]])),
    idea("Moss", stopsOf("radial", [["#dcee9c", 0], ["#5e9b45", 55], ["#1d4a2f", 100]], { centerX: 0, centerY: 0 })),
    idea("Target", stopsOf("radial", [["#f4efe2", 0], ["#f4efe2", 24], ["#e4572e", 24], ["#e4572e", 48], ["#17476b", 48], ["#17476b", 100]])),
    idea("Lamp", stopsOf("radial", [["#ffd98a", 0], ["#a8551f", 40], ["#1c0f0a", 100]], { centerY: 0 })),
    idea("Abyss", stopsOf("radial", [["#1c7c93", 0], ["#0b3247", 50], ["#04101a", 100]], { centerY: 100 })),
    idea("Melon", stopsOf("radial", [["#ff7f6b", 0], ["#ffb79a", 55], ["#dff0c0", 100]], { centerX: 0, centerY: 100 })),
    idea("Pearl", stopsOf("radial", [["#ffffff", 0], ["#d3dde2", 100]], { centerX: 30, centerY: 25 })),
    idea("Lime", stopsOf("radial", [["#e6ff8f", 0], ["#8fc72e", 45], ["#16280c", 100]], { centerX: 100, centerY: 100 })),
    idea("Halo", stopsOf("radial", [["#0c1216", 0], ["#0c1216", 38], ["#f0a35c", 54], ["#0c1216", 80]])),
  ],
  conic: [
    idea("Sweep", stopsOf("conic", [["#0c4a5e", 0], ["#46b5a5", 60], ["#f5ecc4", 100]], { angle: 0 })),
    idea("Cone", stopsOf("conic", [["#f8f4ea", 0], ["#d8c7a6", 50], ["#f8f4ea", 100]], { angle: 0 })),
    idea("Wheel", stopsOf("conic", [["#f2545b", 0], ["#f7b538", 25], ["#5cb870", 50], ["#2f8fc4", 75], ["#f2545b", 100]], { angle: 0 })),
    idea("Beam", stopsOf("conic", [["#0e1418", 0], ["#0e1418", 38], ["#8fd8e8", 50], ["#0e1418", 62], ["#0e1418", 100]], { angle: 0, centerY: 0 })),
    idea("Fold", stopsOf("conic", [["#f58549", 0], ["#f58549", 50], ["#f2a65a", 50], ["#f2a65a", 100]], { angle: 30 })),
    idea("Metal", stopsOf("conic", [["#e9ecee", 0], ["#8b959c", 20], ["#f6f8f9", 40], ["#79838b", 65], ["#e9ecee", 100]], { angle: 45 })),
    idea("Brass", stopsOf("conic", [["#f6e3a8", 0], ["#a8792c", 25], ["#f9eec5", 50], ["#8f6420", 75], ["#f6e3a8", 100]], { angle: 20 })),
    idea("Dune", stopsOf("conic", [["#f3d9b1", 0], ["#c9793f", 50], ["#6b2f1c", 100]], { angle: 270, centerY: 100 })),
    idea("Radar", stopsOf("conic", [["#06140f", 0], ["#06140f", 55], ["#4fd08a", 100]], { angle: 60 })),
    idea("Quarters", stopsOf("conic", [["#17476b", 0], ["#17476b", 25], ["#f4efe2", 25], ["#f4efe2", 50], ["#e4572e", 50], ["#e4572e", 75], ["#f2b84b", 75], ["#f2b84b", 100]], { angle: 0 })),
    idea("Tide", stopsOf("conic", [["#0a3a52", 0], ["#5fc3c8", 50], ["#0a3a52", 100]], { angle: 90, centerX: 0, centerY: 100 })),
    idea("Petal", stopsOf("conic", [["#fff1ea", 0], ["#f59a8b", 33], ["#ffe0b8", 67], ["#fff1ea", 100]], { angle: 200, centerX: 70, centerY: 30 })),
  ],
};

export const ALL_IDEAS = Object.values(IDEAS).flat();
