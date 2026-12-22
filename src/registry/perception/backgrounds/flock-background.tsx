"use client";

import { type CanvasScene, CanvasLayer } from "./kit/canvas-layer";
import { trackPointer } from "./kit/pointer";
import { rgba } from "./kit/rgba";
import { noise3 } from "./kit/value-noise";

export interface FlockBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the birds: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of some of the birds. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether birds fly away from the pointer. @defaultValue true */
  interactive?: boolean;
  /** How many birds there are on a desktop-size area, from 20 to 1600. Smaller areas get fewer. @defaultValue 900 */
  birds?: number;
  /** The size of a bird, in pixels, from 1 to 16. @defaultValue 4 */
  birdSize?: number;
  /** How far a bird sees its neighbors, in pixels, from 15 to 120. @defaultValue 52 */
  sight?: number;
  /** How far apart birds try to stay, in pixels, from 2 to 60. @defaultValue 24 */
  separation?: number;
  /** How strongly birds stay with their neighbors, from 0 to 4. @defaultValue 0.6 */
  cohesion?: number;
  /** How far the flock stretches across the area, from 0 to 1.5. @defaultValue 0.7 */
  spread?: number;
  /** How opaque the birds are, from 0.02 to 1. @defaultValue 0.42 */
  opacity?: number;
  /** The share of birds in the accent color, from 0 to 1. @defaultValue 0.1 */
  accentShare?: number;
  /** How close the pointer comes before birds fly away, in pixels, from 0 to 500. @defaultValue 170 */
  pointerRadius?: number;
}

export const FLOCK_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  birds: 900,
  birdSize: 4,
  sight: 52,
  separation: 24,
  cohesion: 0.6,
  spread: 0.7,
  opacity: 0.42,
  accentShare: 0.1,
  pointerRadius: 170,
} as const;

type FlockSettings = Required<Omit<FlockBackgroundProps, "className" | "color" | "accentColor" | "speed">>;

type Bird = { x: number; y: number; vx: number; vy: number; tone: number; size: number; homeX: number; homeY: number };

const PACE = 95;
const MAX_STEP = 1 / 30;
/** The area `birds` is counted for, about a desktop window. */
const FULL_AREA = 1440 * 860;

// Every bird steers by the few nearest it: keep apart, fly the same way, stay close. The shapes belong to
// nobody. The pointer is the hawk.
function flockScene(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, read: () => FlockSettings): CanvasScene {
  const pointer = trackPointer(canvas);
  const birds: Bird[] = [];
  let size = { width: 0, height: 0 };
  let settledFor = "";
  const cells = new Map<number, Bird[]>();

  const populate = () => {
    const { width: w, height: h } = size;
    const count = Math.round(read().birds * Math.min(1.5, Math.max(0.2, (w * h) / FULL_AREA)));
    const flying = birds.length;
    while (birds.length < count) {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random());
      const homeX = Math.cos(angle) * r * 0.5, homeY = Math.sin(angle) * r * 0.5;
      const bird: Bird = { x: w * (0.5 + homeX * 0.6), y: h * (0.5 + homeY * 0.6), vx: PACE, vy: Math.random() * 20 - 10, tone: Math.random(), size: 0.7 + Math.random() * 0.6, homeX, homeY };
      if (flying) {
        // One that joins later flies in beside another, or the newcomers show as a block.
        const mate = birds[Math.floor(Math.random() * flying)];
        const { sight } = read();
        Object.assign(bird, { x: mate.x + (Math.random() * 2 - 1) * sight, y: mate.y + (Math.random() * 2 - 1) * sight, vx: mate.vx, vy: mate.vy });
      }
      birds.push(bird);
    }
    birds.length = count;
  };

  const fly = (dt: number, t: number) => {
    const v = read();
    const { width: w, height: h } = size;
    const span = Math.min(w, h);
    const { sx, sy } = pointer.p;
    const on = v.interactive ? pointer.p.on : 0;
    const see = v.sight;
    const column = (x: number) => Math.floor(x / see) + 500;
    cells.clear();
    for (const b of birds) {
      const key = column(b.x) * 2000 + column(b.y);
      const cell = cells.get(key);
      if (cell) cell.push(b);
      else cells.set(key, [b]);
    }
    // Where the flock would like to be: a slow figure that stays inside the area.
    const homeX = w * (0.5 + 0.33 * Math.sin(t * 0.23));
    const homeY = h * (0.48 + 0.3 * Math.sin(t * 0.31 + 0.8));
    const close = v.separation * v.separation;
    const rim = span * 0.16;
    for (const b of birds) {
      let seen = 0, headX = 0, headY = 0, midX = 0, midY = 0, pushX = 0, pushY = 0;
      for (let i = column(b.x) - 1; i <= column(b.x) + 1; i++) {
        for (let j = column(b.y) - 1; j <= column(b.y) + 1; j++) {
          const cell = cells.get(i * 2000 + j);
          if (!cell) continue;
          // A handful from each cell is plenty; real starlings follow about seven neighbors.
          for (let k = 0, skip = Math.max(1, Math.floor(cell.length / 6)); k < cell.length; k += skip) {
            const other = cell[k];
            const dx = other.x - b.x, dy = other.y - b.y;
            const d2 = dx * dx + dy * dy;
            if (other === b || d2 > see * see) continue;
            seen++;
            headX += other.vx;
            headY += other.vy;
            midX += dx;
            midY += dy;
            if (d2 < close) {
              const push = (1 - d2 / close) / (Math.sqrt(d2) + 0.5);
              pushX -= dx * push;
              pushY -= dy * push;
            }
          }
        }
      }
      // Each bird has its own place in the flock, so it stretches into ribbons instead of a ball.
      const toX = homeX + b.homeX * w * v.spread - b.x, toY = homeY + b.homeY * h * v.spread - b.y;
      const away = Math.hypot(toX, toY) || 1;
      const call = Math.min(1, Math.max(0, away - span * 0.12) / (span * 0.35)) * PACE * 1.7;
      let fx = (toX / away) * call, fy = (toY / away) * call;
      // Turned back before the edges, harder the closer they get.
      fx += (Math.max(0, 1 - b.x / rim) - Math.max(0, 1 - (w - b.x) / rim)) * PACE * 5;
      fy += (Math.max(0, 1 - b.y / rim) - Math.max(0, 1 - (h - b.y) / rim)) * PACE * 5;
      if (seen) {
        fx += (headX / seen - b.vx) * 2.4 + (midX / seen) * 1.1 * v.cohesion + pushX * PACE * 1.5;
        fy += (headY / seen - b.vy) * 2.4 + (midY / seen) * 1.1 * v.cohesion + pushY * PACE * 1.5;
      }
      fx += noise3(b.x * 0.004, b.y * 0.004, t * 0.25) * PACE * 2.2;
      fy += noise3(b.x * 0.004 + 40, b.y * 0.004, t * 0.25) * PACE * 2.2;
      if (on > 0.01 && v.pointerRadius > 0) {
        const dx = b.x - sx, dy = b.y - sy;
        const d = Math.hypot(dx, dy) || 1;
        const fear = Math.max(0, 1 - d / v.pointerRadius) * on * PACE * 9;
        fx += (dx / d) * fear;
        fy += (dy / d) * fear;
      }
      b.vx += fx * dt;
      b.vy += fy * dt;
      const pace = Math.hypot(b.vx, b.vy) || 1;
      const keep = Math.min(PACE * 1.5, Math.max(PACE * 0.65, pace)) / pace;
      b.vx *= keep;
      b.vy *= keep;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }
  };

  return {
    resize(next) {
      // A box that grows or shrinks keeps its birds, moved to the same place in the new size.
      if (size.width <= 1 || size.height <= 1) birds.length = 0;
      for (const b of birds) {
        b.x *= next.width / size.width;
        b.y *= next.height / size.height;
      }
      size = next;
    },
    frame(t, dt, { width: w, height: h }, colors, real, still) {
      if (w <= 1 || h <= 1) return;
      const { birdSize, opacity, accentShare } = read();
      pointer.ease(real, 8);
      const starting = birds.length === 0;
      populate();
      // The first frame shows a flock already in flight, and so does a still one after what shapes it changes.
      const v = read();
      const shape = [w, h, v.birds, v.sight, v.separation, v.cohesion, v.spread].join();
      const settle = starting ? 160 : still && shape !== settledFor ? 40 : 0;
      settledFor = shape;
      for (let i = settle; i > 0; i--) fly(MAX_STEP, t - i * MAX_STEP);
      const steps = Math.ceil(dt / MAX_STEP);
      for (let i = 0; i < steps; i++) fly(dt / steps, t);
      for (const b of birds) {
        const accent = b.tone < accentShare;
        const pace = Math.hypot(b.vx, b.vy) || 1;
        const l = birdSize * b.size * (0.7 + (0.5 * pace) / PACE);
        const ux = (b.vx / pace) * l, uy = (b.vy / pace) * l;
        ctx.fillStyle = rgba(accent ? colors.accent : colors.color, Math.min(1, opacity * (0.6 + b.size * 0.4) * (accent ? 1.35 : 1)));
        ctx.beginPath();
        ctx.moveTo(b.x + ux, b.y + uy);
        ctx.lineTo(b.x - ux * 0.6 - uy * 0.42, b.y - uy * 0.6 + ux * 0.42);
        ctx.lineTo(b.x - ux * 0.25, b.y - uy * 0.25);
        ctx.lineTo(b.x - ux * 0.6 + uy * 0.42, b.y - uy * 0.6 - ux * 0.42);
        ctx.closePath();
        ctx.fill();
      }
    },
    dispose: pointer.dispose,
  };
}

/** A flock that folds and stretches as one, scattering from the pointer, behind content. */
export function FlockBackground({
  className,
  color = FLOCK_BACKGROUND_DEFAULTS.color,
  accentColor = FLOCK_BACKGROUND_DEFAULTS.accentColor,
  speed = FLOCK_BACKGROUND_DEFAULTS.speed,
  interactive = FLOCK_BACKGROUND_DEFAULTS.interactive,
  birds = FLOCK_BACKGROUND_DEFAULTS.birds,
  birdSize = FLOCK_BACKGROUND_DEFAULTS.birdSize,
  sight = FLOCK_BACKGROUND_DEFAULTS.sight,
  separation = FLOCK_BACKGROUND_DEFAULTS.separation,
  cohesion = FLOCK_BACKGROUND_DEFAULTS.cohesion,
  spread = FLOCK_BACKGROUND_DEFAULTS.spread,
  opacity = FLOCK_BACKGROUND_DEFAULTS.opacity,
  accentShare = FLOCK_BACKGROUND_DEFAULTS.accentShare,
  pointerRadius = FLOCK_BACKGROUND_DEFAULTS.pointerRadius,
}: FlockBackgroundProps) {
  return (
    <CanvasLayer
      slot="flock-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ interactive, birds, birdSize, sight, separation, cohesion, spread, opacity, accentShare, pointerRadius }}
      scene={flockScene}
    />
  );
}
