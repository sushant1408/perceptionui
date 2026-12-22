"use client";

import { type CanvasScene, CanvasLayer } from "./kit/canvas-layer";
import { trackPointer } from "./kit/pointer";
import { rgba } from "./kit/rgba";

export interface ResonanceBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the grains: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of some of the grains. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether grains move out of the pointer's way. @defaultValue true */
  interactive?: boolean;
  /** How many grains there are for every 100,000 square pixels, from 20 to 1200. @defaultValue 520 */
  grains?: number;
  /** The size of a grain, in pixels, from 0.5 to 5. @defaultValue 1.4 */
  grainSize?: number;
  /** The size of one repeat of the pattern, as a share of the shorter side, from 0.2 to 2. @defaultValue 0.6 */
  plateSize?: number;
  /** How long each tone lasts, in seconds, from 2 to 20. @defaultValue 6 */
  hold?: number;
  /** How quickly grains gather into lines, from 0 to 4. @defaultValue 1 */
  pull?: number;
  /** How much grains shake, from 0 to 4: higher makes wider, looser lines. @defaultValue 1 */
  shake?: number;
  /** How opaque the grains are, from 0 to 1. @defaultValue 0.42 */
  opacity?: number;
  /** The share of grains in the accent color, from 0 to 1. @defaultValue 0.12 */
  accentShare?: number;
  /** How far the pointer pushes grains, in pixels, from 0 to 500. @defaultValue 130 */
  pointerRadius?: number;
}

export const RESONANCE_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  grains: 520,
  grainSize: 1.4,
  plateSize: 0.6,
  hold: 6,
  pull: 1,
  shake: 1,
  opacity: 0.42,
  accentShare: 0.12,
  pointerRadius: 130,
} as const;

type ResonanceSettings = Required<Omit<ResonanceBackgroundProps, "className" | "color" | "accentColor" | "speed">>;

type Grain = { x: number; y: number; age: number; life: number; tone: number };

const MAX_STEP = 1 / 30;
/** Seconds a change of tone takes, at the end of each hold. */
const CHANGE = 1.6;
/** The two wave numbers of each tone, played in turn. */
const TONES = [[2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 5], [4, 5], [3, 7]];

/** How far the plate moves at a point for one tone, and which way that grows, written into `out`. */
function plateAt([n, m]: number[], x: number, y: number, out: number[]) {
  const cnx = Math.cos(n * x), cmy = Math.cos(m * y), cmx = Math.cos(m * x), cny = Math.cos(n * y);
  out[0] = cnx * cmy - cmx * cny;
  out[1] = m * Math.sin(m * x) * cny - n * Math.sin(n * x) * cmy;
  out[2] = n * cmx * Math.sin(n * y) - m * cnx * Math.sin(m * y);
}

// Sand on a ringing plate. Grains shake where the plate moves and rest where it doesn't, so they gather
// into the still lines of each tone, then scatter and gather again when the tone changes.
function resonanceScene(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, read: () => ResonanceSettings): CanvasScene {
  const pointer = trackPointer(canvas);
  const grains: Grain[] = [];
  const here = [0, 0, 0], there = [0, 0, 0];
  let settledFor = "";
  const drop = (grain: Grain, w: number, h: number, age = 0) => Object.assign(grain, { x: Math.random() * w, y: Math.random() * h, age, life: 6 + Math.random() * 8 });

  const shift = (dt: number, t: number, w: number, h: number) => {
    const v = read();
    const { sx, sy } = pointer.p;
    const on = v.interactive ? pointer.p.on : 0;
    const beat = Math.max(0, t) / v.hold;
    const from = TONES[Math.floor(beat) % TONES.length];
    const to = TONES[(Math.floor(beat) + 1) % TONES.length];
    const p = Math.max(0, (beat % 1) * v.hold - v.hold + CHANGE) / CHANGE;
    const blend = p * p * (3 - 2 * p);
    const plate = Math.min(w, h) * v.plateSize;
    const wave = Math.PI / plate;
    for (const g of grains) {
      const x = (g.x - w / 2 + plate / 2) * wave;
      const y = (g.y - h / 2 + plate / 2) * wave;
      plateAt(from, x, y, here);
      if (blend > 0) {
        plateAt(to, x, y, there);
        for (let i = 0; i < 3; i++) here[i] += (there[i] - here[i]) * blend;
      }
      const [move, slopeX, slopeY] = here;
      const pull = ((move * v.pull * plate) / (0.6 + slopeX * slopeX + slopeY * slopeY)) * 0.3 * dt;
      const shake = (Math.abs(move) * 90 + 9) * v.shake * Math.sqrt(dt);
      g.x += (Math.random() - 0.5) * shake - pull * slopeX;
      g.y += (Math.random() - 0.5) * shake - pull * slopeY;
      if (on > 0.01 && v.pointerRadius > 0) {
        const dx = g.x - sx, dy = g.y - sy;
        const d = Math.hypot(dx, dy) || 1;
        const push = Math.max(0, 1 - d / v.pointerRadius) * on * 260 * dt;
        g.x += (dx / d) * push;
        g.y += (dy / d) * push;
      }
      g.age += dt;
      if (g.age > g.life || g.x < -10 || g.y < -10 || g.x > w + 10 || g.y > h + 10) drop(g, w, h);
    }
  };

  return {
    frame(t, dt, { width: w, height: h }, colors, real, still) {
      if (w <= 1 || h <= 1) return;
      const v = read();
      pointer.ease(real, 8);
      const starting = grains.length === 0;
      const count = Math.max(1, Math.round((v.grains * w * h) / 1e5));
      while (grains.length < count) grains.push(drop({ tone: Math.random() } as Grain, w, h, starting || still ? 1 : 0));
      grains.length = count;
      // The first frame shows grains already gathered, and so does a still one after what shapes them changes.
      const shape = [w, h, v.grains, v.plateSize, v.hold, v.pull, v.shake].join();
      const settle = starting ? 70 : still && shape !== settledFor ? 40 : 0;
      settledFor = shape;
      if (settle) for (const g of grains) if (g.x > w || g.y > h) drop(g, w, h, 1);
      for (let i = 0; i < settle; i++) shift(MAX_STEP, t, w, h);
      const steps = Math.ceil(dt / MAX_STEP);
      for (let i = 0; i < steps; i++) shift(dt / steps, t, w, h);
      for (const accent of [false, true]) {
        ctx.fillStyle = accent ? rgba(colors.accent, Math.min(1, v.opacity * 1.5)) : rgba(colors.color, v.opacity);
        for (const g of grains) {
          if (g.tone < v.accentShare !== accent) continue;
          // Grains come and go by size, so none pop.
          const s = v.grainSize * Math.max(0, Math.min(1, g.age * 1.5, (g.life - g.age) * 1.5));
          ctx.fillRect(g.x - s / 2, g.y - s / 2, s, s);
        }
      }
    },
    dispose: pointer.dispose,
  };
}

/** Sand on a ringing plate, gathering into the still lines of each tone, behind content. */
export function ResonanceBackground({
  className,
  color = RESONANCE_BACKGROUND_DEFAULTS.color,
  accentColor = RESONANCE_BACKGROUND_DEFAULTS.accentColor,
  speed = RESONANCE_BACKGROUND_DEFAULTS.speed,
  interactive = RESONANCE_BACKGROUND_DEFAULTS.interactive,
  grains = RESONANCE_BACKGROUND_DEFAULTS.grains,
  grainSize = RESONANCE_BACKGROUND_DEFAULTS.grainSize,
  plateSize = RESONANCE_BACKGROUND_DEFAULTS.plateSize,
  hold = RESONANCE_BACKGROUND_DEFAULTS.hold,
  pull = RESONANCE_BACKGROUND_DEFAULTS.pull,
  shake = RESONANCE_BACKGROUND_DEFAULTS.shake,
  opacity = RESONANCE_BACKGROUND_DEFAULTS.opacity,
  accentShare = RESONANCE_BACKGROUND_DEFAULTS.accentShare,
  pointerRadius = RESONANCE_BACKGROUND_DEFAULTS.pointerRadius,
}: ResonanceBackgroundProps) {
  return (
    <CanvasLayer
      slot="resonance-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ interactive, grains, grainSize, plateSize, hold, pull, shake, opacity, accentShare, pointerRadius }}
      scene={resonanceScene}
    />
  );
}
