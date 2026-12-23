"use client";

import { type CanvasScene, CanvasLayer } from "./kit/canvas-layer";
import { createGuide } from "./kit/guide";
import { rgba } from "./kit/rgba";

export interface PendulumBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the pendulums: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the accented pendulums. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether the pointer pushes it. @defaultValue true */
  interactive?: boolean;
  /** How many pendulums there are on a wide area, from 3 to 60. A narrow one gets fewer. @defaultValue 32 */
  bobs?: number;
  /** The length of the longest one, as a share of the height, from 0.2 to 1.3. @defaultValue 0.86 */
  length?: number;
  /** How far they swing, in degrees, from 1 to 60. @defaultValue 17 */
  swing?: number;
  /** How long they take to come back into line, in seconds, from 20 to 240. Longer swings slower. @defaultValue 110 */
  cycle?: number;
  /** The radius of a bob, in pixels, from 1 to 30. @defaultValue 5 */
  bobSize?: number;
  /** How long the trail behind a bob is, in seconds, from 0 to 1.5. @defaultValue 0.35 */
  trail?: number;
  /** How opaque the strings are, from 0 to 1. @defaultValue 0.13 */
  stringOpacity?: number;
  /** The share of the pendulums in the accent color, from 0 to 1. @defaultValue 0.2 */
  accentShare?: number;
  /** How opaque the bobs are, from 0.05 to 1. @defaultValue 0.62 */
  opacity?: number;
  /** How far around the pointer it pushes them away, in pixels, from 0 to 400. At 0 it does nothing. @defaultValue 120 */
  pointerRadius?: number;
}

export const PENDULUM_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  bobs: 32,
  length: 0.86,
  swing: 17,
  cycle: 110,
  bobSize: 5,
  trail: 0.35,
  stringOpacity: 0.13,
  accentShare: 0.2,
  opacity: 0.62,
  pointerRadius: 120,
} as const;

type PendulumSettings = Required<Omit<PendulumBackgroundProps, "className" | "color" | "accentColor">>;

const TRAIL_PARTS = 14;

// Each pendulum swings a whole number of times a cycle, one more than the last, so they drift
// apart and all come back together. A bob the pointer pushed swings its way back to that.
function pendulumScene(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, read: () => PendulumSettings): CanvasScene {
  const guide = createGuide(canvas);
  let pushed: { angle: number; pace: number }[] = [];
  return {
    frame(t, dt, { width, height }, { color, accent }, real) {
      const v = read();
      const n = Math.max(3, Math.round(v.bobs * Math.min(1, Math.max(0.45, width / 1200))));
      if (pushed.length !== n) pushed = Array.from({ length: n }, (_, i) => pushed[i] ?? { angle: 0, pace: 0 });
      guide.step(real, width, height, { wander: 0, rate: 20, interactive: v.interactive });
      const { g } = guide;
      const swing = (v.swing * Math.PI) / 180;
      // The longest one's swings a cycle. In step with the count, it keeps the row's shape.
      const slowest = Math.max(1, Math.round((22 / 26) * n));
      // A few seconds in, so it doesn't start as a straight line.
      const now = t + 5;
      for (let k = 0; k < n; k++) {
        const swings = slowest + k;
        const w = (Math.PI * 2 * swings) / v.cycle;
        const long = Math.max(1, height * v.length * (slowest / swings) ** 2);
        const px = width * (1.04 - (1.08 * (k + 0.5)) / n);
        const own = pushed[k];
        const at = (time: number) => swing * Math.cos(w * time) + own.angle;
        const x = px + Math.sin(at(now)) * long;
        const y = Math.cos(at(now)) * long;
        if (g.present && v.pointerRadius > 0) {
          const near = 1 - Math.hypot(x - g.x, y - g.y) / v.pointerRadius;
          if (near > 0) own.pace += ((x < g.x ? -1 : 1) * near * 9 + (g.vx / long) * 2) * dt;
        }
        // A fast one on a slow screen would overshoot in one step, so it takes several.
        const parts = Math.max(1, Math.ceil(w * dt * 2));
        for (let i = 0; i < parts; i++) {
          own.pace += (-w * w * own.angle - own.pace * 0.7) * (dt / parts);
          own.angle = Math.min(0.9, Math.max(-0.9, own.angle + own.pace * (dt / parts)));
        }
        const tone = (k * 0.618) % 1 < v.accentShare ? accent : color;
        ctx.strokeStyle = rgba(color, v.stringOpacity);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.lineWidth = v.bobSize * 1.1;
        for (let i = 0; i < TRAIL_PARTS && v.trail > 0; i++) {
          const from = at(now - (v.trail * (i + 1)) / TRAIL_PARTS);
          const to = at(now - (v.trail * i) / TRAIL_PARTS);
          ctx.strokeStyle = rgba(tone, v.opacity * 0.32 * (1 - i / TRAIL_PARTS) ** 2);
          ctx.beginPath();
          ctx.arc(px, 0, long, Math.PI / 2 - from, Math.PI / 2 - to, from < to);
          ctx.stroke();
        }
        ctx.fillStyle = rgba(tone, v.opacity);
        ctx.beginPath();
        ctx.arc(x, y, v.bobSize, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    dispose: guide.dispose,
  };
}

/** A row of pendulums that fall out of step into waves and come back into line, behind content. */
export function PendulumBackground({
  className,
  color = PENDULUM_BACKGROUND_DEFAULTS.color,
  accentColor = PENDULUM_BACKGROUND_DEFAULTS.accentColor,
  speed = PENDULUM_BACKGROUND_DEFAULTS.speed,
  interactive = PENDULUM_BACKGROUND_DEFAULTS.interactive,
  bobs = PENDULUM_BACKGROUND_DEFAULTS.bobs,
  length = PENDULUM_BACKGROUND_DEFAULTS.length,
  swing = PENDULUM_BACKGROUND_DEFAULTS.swing,
  cycle = PENDULUM_BACKGROUND_DEFAULTS.cycle,
  bobSize = PENDULUM_BACKGROUND_DEFAULTS.bobSize,
  trail = PENDULUM_BACKGROUND_DEFAULTS.trail,
  stringOpacity = PENDULUM_BACKGROUND_DEFAULTS.stringOpacity,
  accentShare = PENDULUM_BACKGROUND_DEFAULTS.accentShare,
  opacity = PENDULUM_BACKGROUND_DEFAULTS.opacity,
  pointerRadius = PENDULUM_BACKGROUND_DEFAULTS.pointerRadius,
}: PendulumBackgroundProps) {
  return (
    <CanvasLayer
      slot="pendulum-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ speed, interactive, bobs, length, swing, cycle, bobSize, trail, stringOpacity, accentShare, opacity, pointerRadius }}
      scene={pendulumScene}
    />
  );
}
