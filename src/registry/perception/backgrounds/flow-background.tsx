"use client";

import { type CanvasScene, CanvasLayer } from "./kit/canvas-layer";
import { rgba } from "./kit/rgba";
import { noise3 } from "./kit/value-noise";

export interface FlowBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the streaks: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the accent streaks. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast the streaks travel, as a multiple of 70 pixels per second, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** How many streaks there are, from 100 to 3000. Many cost frames on slow devices. @defaultValue 650 */
  particles?: number;
  /** How tightly the currents curl, from 0.3 to 5. @defaultValue 1.4 */
  turbulence?: number;
  /** How many steps of its path each streak keeps, from 4 to 160. @defaultValue 70 */
  trail?: number;
  /** The width of a streak, in pixels, from 0.5 to 3. @defaultValue 1.1 */
  lineWidth?: number;
  /** How opaque the streaks are, from 0.05 to 1. @defaultValue 0.32 */
  opacity?: number;
  /** The share of streaks in the accent color, from 0 to 1. @defaultValue 0.125 */
  accentShare?: number;
}

export const FLOW_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  particles: 650,
  turbulence: 1.4,
  trail: 70,
  lineWidth: 1.1,
  opacity: 0.32,
  accentShare: 0.125,
} as const;

type FlowSettings = Required<Omit<FlowBackgroundProps, "className" | "color" | "accentColor" | "speed">>;
type Particle = { xs: number[]; ys: number[]; life: number; age: number; accent: boolean };

const FLOW_PACE = 70;
const FADE_STEPS = 4;

function flowScene(ctx: CanvasRenderingContext2D, _canvas: HTMLCanvasElement, read: () => FlowSettings): CanvasScene {
  let particles: Particle[] = [];
  let size = { width: 0, height: 0 };
  const spawn = (p?: Particle): Particle => {
    const next = p ?? { xs: [], ys: [], life: 0, age: 0, accent: false };
    next.accent = Math.random() < read().accentShare;
    next.xs = [Math.random() * size.width];
    next.ys = [Math.random() * size.height];
    next.life = 6 + Math.random() * 8;
    next.age = 0;
    return next;
  };
  const populate = () => {
    const target = Math.max(0, Math.round(read().particles));
    while (particles.length < target) particles.push(spawn());
    particles.length = target;
  };
  const step = (t: number, dt: number) => {
    const { turbulence, trail } = read();
    const keep = Math.max(2, Math.round(trail));
    for (const p of particles) {
      const x = p.xs[p.xs.length - 1];
      const y = p.ys[p.ys.length - 1];
      const angle = noise3(x * turbulence * 0.001, y * turbulence * 0.001, t * 0.08) * Math.PI * 2.2;
      const nx = x + Math.cos(angle) * FLOW_PACE * dt;
      const ny = y + Math.sin(angle) * FLOW_PACE * dt;
      p.xs.push(nx);
      p.ys.push(ny);
      while (p.xs.length > keep) {
        p.xs.shift();
        p.ys.shift();
      }
      p.life -= dt;
      p.age += dt;
      if (p.life <= 0 || nx < -20 || ny < -20 || nx > size.width + 20 || ny > size.height + 20) spawn(p);
    }
  };
  return {
    resize(next) {
      // A box that grows or shrinks keeps its streaks, stretched to the new size. Only the first real
      // size, or one after a collapse to nothing, fills the field afresh.
      const fresh = size.width <= 1 || size.height <= 1 || !particles.length;
      const kx = next.width / Math.max(1, size.width);
      const ky = next.height / Math.max(1, size.height);
      size = next;
      if (!fresh) {
        for (const p of particles) {
          p.xs = p.xs.map((x) => x * kx);
          p.ys = p.ys.map((y) => y * ky);
        }
        return;
      }
      particles = [];
      populate();
      // Settle the field before the first frame, so it opens on currents, not on dots.
      for (let i = 0; i < 90; i++) step(0, 1 / 60);
    },
    frame(t, dt, _size, colors) {
      populate();
      if (dt > 0) step(t, dt);
      const { lineWidth, opacity } = read();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = lineWidth;
      // Each streak fades in after it spawns and out before it ends, in a few steps, so no trail pops.
      const fade = (p: Particle) => Math.min(1, p.age / 1.2, p.life / 1.2);
      for (const accent of [false, true]) {
        for (let level = 1; level <= FADE_STEPS; level++) {
          ctx.strokeStyle = rgba(accent ? colors.accent : colors.color, (accent ? 0.75 : opacity) * (level / FADE_STEPS));
          ctx.beginPath();
          for (const p of particles) {
            if (p.accent !== accent || p.xs.length < 2 || Math.ceil(fade(p) * FADE_STEPS) !== level) continue;
            ctx.moveTo(p.xs[0], p.ys[0]);
            for (let i = 1; i < p.xs.length; i++) ctx.lineTo(p.xs[i], p.ys[i]);
          }
          ctx.stroke();
        }
      }
    },
  };
}

/** Streaks carried along slowly curving currents, a few in the accent color, behind content. */
export function FlowBackground({
  className,
  color = FLOW_BACKGROUND_DEFAULTS.color,
  accentColor = FLOW_BACKGROUND_DEFAULTS.accentColor,
  speed = FLOW_BACKGROUND_DEFAULTS.speed,
  particles = FLOW_BACKGROUND_DEFAULTS.particles,
  turbulence = FLOW_BACKGROUND_DEFAULTS.turbulence,
  trail = FLOW_BACKGROUND_DEFAULTS.trail,
  lineWidth = FLOW_BACKGROUND_DEFAULTS.lineWidth,
  opacity = FLOW_BACKGROUND_DEFAULTS.opacity,
  accentShare = FLOW_BACKGROUND_DEFAULTS.accentShare,
}: FlowBackgroundProps) {
  return (
    <CanvasLayer
      slot="flow-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ particles, turbulence, trail, lineWidth, opacity, accentShare }}
      scene={flowScene}
    />
  );
}
