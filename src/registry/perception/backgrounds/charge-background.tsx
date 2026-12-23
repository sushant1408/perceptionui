"use client";

import { type CanvasScene, CanvasLayer } from "./kit/canvas-layer";
import { createGuide } from "./kit/guide";
import { rgba } from "./kit/rgba";

export interface ChargeBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the lines and the negative charges: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the positive charges and what flows along the lines. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether the pointer is one more charge. @defaultValue true */
  interactive?: boolean;
  /** How many pairs of charges there are, from 1 to 6. @defaultValue 3 */
  pairs?: number;
  /** How many lines leave each charge, from 4 to 48. @defaultValue 18 */
  lines?: number;
  /** How hard the charges pull on each other, from 0 to 4. @defaultValue 1 */
  force?: number;
  /** The width of a line, in pixels, from 0.5 to 5. @defaultValue 1 */
  lineWidth?: number;
  /** The radius of a charge, in pixels, from 0 to 24. @defaultValue 5 */
  chargeSize?: number;
  /** How fast the sparks run along the lines, from 0 to 12. @defaultValue 2.5 */
  flow?: number;
  /** How bright the sparks are, from 0 to 1. @defaultValue 0.95 */
  glow?: number;
  /** How opaque the lines are, from 0.02 to 1. @defaultValue 0.26 */
  opacity?: number;
  /** The pointer's charge, from -2 to 2. Below 0 it is negative; at 0 it is none. @defaultValue 1 */
  pointerCharge?: number;
}

export const CHARGE_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  pairs: 3,
  lines: 18,
  force: 1,
  lineWidth: 1,
  chargeSize: 5,
  flow: 2.5,
  glow: 0.95,
  opacity: 0.26,
  pointerCharge: 1,
} as const;

type ChargeSettings = Required<Omit<ChargeBackgroundProps, "className" | "color" | "accentColor">>;

type Charge = { x: number; y: number; vx: number; vy: number; sign: number };

// The fastest a charge drifts, in pixels a second.
const TOP_PACE = 36;
// How far a line is followed at a time, and for how many of those steps.
const STRIDE = 9;
const STRIDES = 260;
const SPARK = 9;

const chance = (i: number) => {
  const n = Math.sin(i * 127.1 + 3.7) * 43758.5453;
  return n - Math.floor(n);
};

// Charges drift under each other's pull. Each frame, lines are followed out of every one along the field.
function chargeScene(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, read: () => ChargeSettings): CanvasScene {
  const guide = createGuide(canvas);
  let charges: Charge[] = [];
  let present = 0;
  let clock = 0;
  let box = { width: 0, height: 0 };
  const step = (seconds: number, w: number, h: number) => {
    const v = read();
    const soft = Math.max(1, Math.min(w, h) * 0.22);
    clock += seconds;
    for (const a of charges) {
      let ax = (w / 2 - a.x) * 0.02;
      let ay = (h / 2 - a.y) * 0.035;
      for (const b of charges) {
        if (a === b) continue;
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const apart = dx * dx + dy * dy;
        // Pulled or pushed by its sign, and always held off a little up close, so two never merge.
        const pull = (a.sign * b.sign * v.force * 1.4e6) / (apart + soft * soft) ** 1.5 + Math.exp(-apart / 4900) * 1.6;
        ax += dx * pull;
        ay += dy * pull;
      }
      a.vx += ax * seconds;
      a.vy += ay * seconds;
      const slow = Math.min(1, TOP_PACE / (Math.hypot(a.vx, a.vy) || 1));
      a.vx *= slow;
      a.vy *= slow;
      a.x += a.vx * seconds;
      a.y += a.vy * seconds;
      if (a.x < 30 || a.x > w - 30) a.vx = Math.abs(a.vx) * (a.x < 30 ? 1 : -1);
      if (a.y < 30 || a.y > h - 30) a.vy = Math.abs(a.vy) * (a.y < 30 ? 1 : -1);
    }
  };
  return {
    frame(_t, dt, { width, height }, { color, accent }, real, still) {
      // A hidden parent has no room to spread them in yet.
      if (width < 1 || height < 1) return;
      const v = read();
      const n = Math.round(v.pairs) * 2;
      if (box.width !== width || box.height !== height) {
        for (const charge of charges) {
          charge.x *= width / box.width;
          charge.y *= height / box.height;
        }
        box = { width, height };
      }
      if (charges.length !== n) {
        charges = Array.from({ length: n }, (_, i) => charges[i] ?? { x: width * (0.12 + 0.76 * ((i * 0.618 + 0.25) % 1)), y: height * (0.15 + 0.7 * ((i * 0.381 + 0.6) % 1)), vx: (chance(i) - 0.5) * 60, vy: (chance(i + 9) - 0.5) * 60, sign: i % 2 ? -1 : 1 });
        for (let i = 0; i < 120; i++) step(1 / 60, width, height);
      }
      const parts = Math.max(1, Math.ceil(dt * 30));
      for (let i = 0; i < parts && dt > 0; i++) step(dt / parts, width, height);
      guide.step(real, width, height, { wander: 0, rate: 14, interactive: v.interactive && !still });
      const { g } = guide;
      if (!still) present += ((g.present ? 1 : 0) - present) * (1 - Math.exp(-real * 5));
      const all = charges.map(({ x, y, sign }) => ({ x, y, sign }));
      if (present > 0.02 && v.pointerCharge !== 0) all.push({ x: g.x, y: g.y, sign: v.pointerCharge * present });
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      all.forEach((from, c) => {
        const way = Math.sign(from.sign);
        const count = Math.round(Math.round(v.lines) * Math.min(1.5, Math.abs(from.sign)));
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + c * 0.7;
          let x = from.x + Math.cos(a) * 9;
          let y = from.y + Math.sin(a) * 9;
          const points = [x, y];
          let landed = false;
          for (let s = 0; s < STRIDES; s++) {
            let ex = 0;
            let ey = 0;
            for (const other of all) {
              const dx = x - other.x;
              const dy = y - other.y;
              const apart = dx * dx + dy * dy + 1;
              if (s > 1 && other !== from && Math.sign(other.sign) !== way && apart < 120) landed = true;
              // On a flat page a charge falls off as one over the distance, which makes these the true lines.
              ex += (other.sign * dx) / apart;
              ey += (other.sign * dy) / apart;
            }
            if (landed) break;
            const strength = Math.hypot(ex, ey) || 1;
            x += (ex / strength) * STRIDE * way;
            y += (ey / strength) * STRIDE * way;
            points.push(x, y);
            if (x < -160 || y < -160 || x > width + 160 || y > height + 160) break;
          }
          // A line that joins two charges was already drawn from the positive end.
          if (way < 0 && landed) continue;
          const length = points.length / 2;
          ctx.lineWidth = v.lineWidth;
          ctx.strokeStyle = rgba(color, v.opacity);
          ctx.beginPath();
          ctx.moveTo(points[0], points[1]);
          for (let j = 1; j < length; j++) ctx.lineTo(points[j * 2], points[j * 2 + 1]);
          ctx.stroke();
          if (v.glow === 0) continue;
          const run = (clock * v.flow * 9 + chance(c * 50 + i) * 170) % 170;
          const head = Math.floor(way > 0 ? run : length - run);
          ctx.lineWidth = v.lineWidth * 1.6;
          for (let j = 0; j < SPARK; j++) {
            const m = head - j * way;
            if (m < 1 || m >= length) continue;
            ctx.strokeStyle = rgba(accent, v.glow * (1 - j / SPARK) ** 1.5);
            ctx.beginPath();
            ctx.moveTo(points[m * 2 - 2], points[m * 2 - 1]);
            ctx.lineTo(points[m * 2], points[m * 2 + 1]);
            ctx.stroke();
          }
        }
      });
      if (v.chargeSize === 0) return;
      for (const { x, y, sign } of charges) {
        ctx.beginPath();
        ctx.arc(x, y, v.chargeSize, 0, Math.PI * 2);
        if (sign > 0) {
          ctx.fillStyle = rgba(accent, 0.9);
          ctx.fill();
        } else {
          ctx.lineWidth = 1.25;
          ctx.strokeStyle = rgba(color, 0.9);
          ctx.stroke();
        }
      }
    },
    dispose: guide.dispose,
  };
}

/** Charges pulling on each other with the lines of force between them, behind content. */
export function ChargeBackground({
  className,
  color = CHARGE_BACKGROUND_DEFAULTS.color,
  accentColor = CHARGE_BACKGROUND_DEFAULTS.accentColor,
  speed = CHARGE_BACKGROUND_DEFAULTS.speed,
  interactive = CHARGE_BACKGROUND_DEFAULTS.interactive,
  pairs = CHARGE_BACKGROUND_DEFAULTS.pairs,
  lines = CHARGE_BACKGROUND_DEFAULTS.lines,
  force = CHARGE_BACKGROUND_DEFAULTS.force,
  lineWidth = CHARGE_BACKGROUND_DEFAULTS.lineWidth,
  chargeSize = CHARGE_BACKGROUND_DEFAULTS.chargeSize,
  flow = CHARGE_BACKGROUND_DEFAULTS.flow,
  glow = CHARGE_BACKGROUND_DEFAULTS.glow,
  opacity = CHARGE_BACKGROUND_DEFAULTS.opacity,
  pointerCharge = CHARGE_BACKGROUND_DEFAULTS.pointerCharge,
}: ChargeBackgroundProps) {
  return (
    <CanvasLayer
      slot="charge-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ speed, interactive, pairs, lines, force, lineWidth, chargeSize, flow, glow, opacity, pointerCharge }}
      scene={chargeScene}
    />
  );
}
