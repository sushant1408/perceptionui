"use client";

import { type CanvasScene, CanvasLayer } from "./kit/canvas-layer";
import { trackPointer } from "./kit/pointer";
import { rgba } from "./kit/rgba";

export interface OrbitsBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the rings and most bodies: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the rest of the bodies. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether the rings tip slightly toward the pointer. @defaultValue true */
  interactive?: boolean;
  /** How many rings there are, from 1 to 20. @defaultValue 8 */
  rings?: number;
  /** The radius of the smallest ring, in pixels, from 10 to 400. @defaultValue 70 */
  innerRadius?: number;
  /** The distance between rings, in pixels, from 8 to 200. @defaultValue 62 */
  ringGap?: number;
  /** How many bodies circle on each ring, from 0 to 8. @defaultValue 1 */
  bodies?: number;
  /** The radius of a body, in pixels, from 0.5 to 14. @defaultValue 3 */
  bodySize?: number;
  /** How long the trail behind a body is, in pixels, from 0 to 800. @defaultValue 180 */
  trail?: number;
  /** How thick the rings are, in pixels, from 0.5 to 4. @defaultValue 1 */
  lineWidth?: number;
  /** How far the rings tip away, from 0 to 0.95: 0 is a full circle. @defaultValue 0.6 */
  tilt?: number;
  /** How far the rings are turned, in degrees, from -90 to 90. @defaultValue -14 */
  angle?: number;
  /** How opaque the rings are, from 0.02 to 1. @defaultValue 0.28 */
  opacity?: number;
  /** The share of bodies in the accent color, from 0 to 1. @defaultValue 0.4 */
  accentShare?: number;
  /** Where the center is across the area, from 0 to 1: 0 is the left edge, 1 the right. @defaultValue 0.66 */
  originX?: number;
  /** Where the center is down the area, from 0 to 1: 0 is the top edge, 1 the bottom. @defaultValue 0.5 */
  originY?: number;
  /** How far the rings tip with the pointer, from 0 to 4. @defaultValue 1 */
  parallax?: number;
}

export const ORBITS_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  rings: 8,
  innerRadius: 70,
  ringGap: 62,
  bodies: 1,
  bodySize: 3,
  trail: 180,
  lineWidth: 1,
  tilt: 0.6,
  angle: -14,
  opacity: 0.28,
  accentShare: 0.4,
  originX: 0.66,
  originY: 0.5,
  parallax: 1,
} as const;

type OrbitsSettings = Required<Omit<OrbitsBackgroundProps, "className" | "color" | "accentColor" | "speed">>;

const TRAIL_STEPS = 28;

// Rings around one center, seen at a tilt, with bodies on each. Outer ones take longer, as in the sky.
function orbitsScene(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, read: () => OrbitsSettings): CanvasScene {
  const pointer = trackPointer(canvas);
  // How far each ring has turned. Adding it up keeps bodies in place when a setting changes their pace.
  const turned: number[] = [];
  return {
    frame(_t, dt, { width: w, height: h }, colors, real) {
      const v = read();
      pointer.ease(real, 3);
      const on = v.interactive ? pointer.p.on : 0;
      const at = pointer.within(w, h);
      const px = (at.x / Math.max(1, w) - 0.5) * on * v.parallax;
      const py = (at.y / Math.max(1, h) - 0.5) * on * v.parallax;
      const cx = w * v.originX;
      const cy = h * v.originY;
      const flat = Math.min(1, Math.max(0.05, 1 - v.tilt + py * 0.25));
      const turn = ((v.angle + px * 14) * Math.PI) / 180;
      const rings = Math.round(v.rings);
      const bodies = Math.round(v.bodies);
      ctx.lineCap = "butt";
      for (let i = 0; i < rings; i++) {
        const r = v.innerRadius + i * v.ringGap;
        const fade = 1 - (i / rings) * 0.75;
        ctx.lineWidth = v.lineWidth;
        ctx.strokeStyle = rgba(colors.color, v.opacity * fade);
        ctx.beginPath();
        ctx.ellipse(cx, cy, r, r * flat, turn, 0, Math.PI * 2);
        ctx.stroke();
        // Every third ring runs the other way.
        const way = i % 3 === 1 ? -1 : 1;
        turned[i] = (turned[i] ?? 0) + dt * 0.5 * Math.pow(v.innerRadius / r, 0.75) * way;
        for (let b = 0; b < bodies; b++) {
          const place = i * 2.399963 + (b / bodies) * Math.PI * 2 + turned[i];
          const accent = (i * 7 + b * 3) % 10 < v.accentShare * 10;
          const tone = accent ? colors.accent : colors.color;
          const span = Math.min(v.trail / r, Math.PI * 1.9);
          ctx.lineWidth = Math.max(v.lineWidth, v.bodySize * 0.7);
          for (let s = 0; s < TRAIL_STEPS && v.trail > 0; s++) {
            const from = place - way * span * (s / TRAIL_STEPS);
            // Steps overlap a little, or hairline gaps show between them.
            const to = place - way * span * ((s + 1.02) / TRAIL_STEPS);
            ctx.strokeStyle = rgba(tone, Math.min(1, (accent ? 0.7 : v.opacity * 2) * fade * (1 - s / TRAIL_STEPS) ** 2));
            ctx.beginPath();
            ctx.ellipse(cx, cy, r, r * flat, turn, Math.min(from, to), Math.max(from, to));
            ctx.stroke();
          }
          const ex = Math.cos(place) * r;
          const ey = Math.sin(place) * r * flat;
          // The near side of a ring, lower on screen, is a little larger.
          const near = 1 + Math.sin(place) * v.tilt * 0.35;
          ctx.fillStyle = rgba(tone, (accent ? 1 : Math.min(1, v.opacity * 3.4)) * Math.max(0.45, fade));
          ctx.beginPath();
          ctx.arc(cx + ex * Math.cos(turn) - ey * Math.sin(turn), cy + ex * Math.sin(turn) + ey * Math.cos(turn), v.bodySize * near, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
    dispose: pointer.dispose,
  };
}

/** Tilted rings with small bodies circling on them, trailing light, behind content. */
export function OrbitsBackground({
  className,
  color = ORBITS_BACKGROUND_DEFAULTS.color,
  accentColor = ORBITS_BACKGROUND_DEFAULTS.accentColor,
  speed = ORBITS_BACKGROUND_DEFAULTS.speed,
  interactive = ORBITS_BACKGROUND_DEFAULTS.interactive,
  rings = ORBITS_BACKGROUND_DEFAULTS.rings,
  innerRadius = ORBITS_BACKGROUND_DEFAULTS.innerRadius,
  ringGap = ORBITS_BACKGROUND_DEFAULTS.ringGap,
  bodies = ORBITS_BACKGROUND_DEFAULTS.bodies,
  bodySize = ORBITS_BACKGROUND_DEFAULTS.bodySize,
  trail = ORBITS_BACKGROUND_DEFAULTS.trail,
  lineWidth = ORBITS_BACKGROUND_DEFAULTS.lineWidth,
  tilt = ORBITS_BACKGROUND_DEFAULTS.tilt,
  angle = ORBITS_BACKGROUND_DEFAULTS.angle,
  opacity = ORBITS_BACKGROUND_DEFAULTS.opacity,
  accentShare = ORBITS_BACKGROUND_DEFAULTS.accentShare,
  originX = ORBITS_BACKGROUND_DEFAULTS.originX,
  originY = ORBITS_BACKGROUND_DEFAULTS.originY,
  parallax = ORBITS_BACKGROUND_DEFAULTS.parallax,
}: OrbitsBackgroundProps) {
  return (
    <CanvasLayer
      slot="orbits-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ interactive, rings, innerRadius, ringGap, bodies, bodySize, trail, lineWidth, tilt, angle, opacity, accentShare, originX, originY, parallax }}
      scene={orbitsScene}
    />
  );
}
