"use client";

import { type CanvasScene, CanvasLayer } from "./kit/canvas-layer";
import type { RGB } from "./kit/colors";
import { trackPointer } from "./kit/pointer";
import { rgba } from "./kit/rgba";

export interface CompassBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the needles: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of needles close to the magnet or the pointer. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether needles near the pointer turn to it. @defaultValue true */
  interactive?: boolean;
  /** The distance between needles, in pixels, from 12 to 100. @defaultValue 34 */
  spacing?: number;
  /** The length of a needle, in pixels, from 3 to 80. @defaultValue 16 */
  needleLength?: number;
  /** How thick a needle is, in pixels, from 0.5 to 6. @defaultValue 1.25 */
  lineWidth?: number;
  /** The length of the magnet, as a share of the shorter side, from 0.02 to 1.5. @defaultValue 0.5 */
  magnet?: number;
  /** How quickly needles swing round, from 1 to 20. @defaultValue 7 */
  stiffness?: number;
  /** How soon needles settle, from 0.05 to 1.2: lower swings past more. At 1 and above they stop without swinging past. @defaultValue 0.3 */
  damping?: number;
  /** How opaque the needles are, from 0 to 1. @defaultValue 0.32 */
  opacity?: number;
  /** How strongly needles near the magnet take the accent color, from 0 to 1. @defaultValue 0.7 */
  glow?: number;
  /** How far the pointer reaches, in pixels, from 0 to 600. @defaultValue 200 */
  pointerRadius?: number;
}

export const COMPASS_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  spacing: 34,
  needleLength: 16,
  lineWidth: 1.25,
  magnet: 0.5,
  stiffness: 7,
  damping: 0.3,
  opacity: 0.32,
  glow: 0.7,
  pointerRadius: 200,
} as const;

type CompassSettings = Required<Omit<CompassBackgroundProps, "className" | "color" | "accentColor" | "speed">>;

const MAX_STEP = 1 / 30;

// Needles that line up with a wandering magnet, and point at the pointer when it is near. Each has weight:
// it swings past where it is going and settles.
function compassScene(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, read: () => CompassSettings): CanvasScene {
  const pointer = trackPointer(canvas);
  let turn = new Float32Array(0);
  let spin = new Float32Array(0);
  return {
    frame(t, dt, { width: w, height: h }, { color, accent }, real) {
      if (w <= 1 || h <= 1) return;
      const v = read();
      pointer.ease(real, 6);
      const { sx, sy } = pointer.p;
      const on = v.interactive ? pointer.p.on : 0;
      const cols = Math.ceil(w / v.spacing) + 1;
      const rows = Math.ceil(h / v.spacing) + 1;
      // A new grid, or a still frame, starts with every needle already at rest.
      let settle = real === 0;
      if (turn.length !== cols * rows) {
        turn = new Float32Array(cols * rows);
        spin = new Float32Array(cols * rows);
        settle = true;
      }
      const left = (w - (cols - 1) * v.spacing) / 2;
      const top = (h - (rows - 1) * v.spacing) / 2;
      const span = Math.min(w, h);
      // The magnet's two ends, circling a point that itself drifts.
      const mx = w * (0.5 + 0.34 * Math.sin(t * 0.21));
      const my = h * (0.5 + 0.3 * Math.sin(t * 0.17 + 1.3));
      const endX = Math.cos(t * 0.33) * span * v.magnet * 0.5;
      const endY = Math.sin(t * 0.33) * span * v.magnet * 0.5;
      const stiff = v.stiffness * v.stiffness;
      const damp = 2 * v.stiffness * v.damping;
      const steps = Math.ceil(dt / MAX_STEP);
      const half = v.needleLength / 2;
      ctx.lineCap = "round";
      ctx.lineWidth = v.lineWidth;
      for (let i = 0; i < turn.length; i++) {
        const x = left + (i % cols) * v.spacing;
        const y = top + Math.floor(i / cols) * v.spacing;
        const ax = x - mx - endX, ay = y - my - endY, bx = x - mx + endX, by = y - my + endY;
        const a2 = Math.max(400, ax * ax + ay * ay);
        const b2 = Math.max(400, bx * bx + by * by);
        let fx = ax / a2 - bx / b2;
        let fy = ay / a2 - by / b2;
        let near = 0;
        if (on > 0.01 && v.pointerRadius > 0) {
          const px = sx - x, py = sy - y;
          const d = Math.hypot(px, py) || 1;
          const pull = Math.hypot(fx, fy) || 1;
          near = Math.exp(-((d / v.pointerRadius) ** 2)) * on;
          fx = (fx / pull) * (1 - near) + (px / d) * near;
          fy = (fy / pull) * (1 - near) + (py / d) * near;
        }
        const want = Math.atan2(fy, fx);
        if (settle) {
          turn[i] = want;
          spin[i] = 0;
        }
        for (let s = 0; s < steps && !settle; s++) {
          const step = dt / steps;
          // The shorter way round.
          let gap = want - turn[i];
          gap -= Math.round(gap / (Math.PI * 2)) * Math.PI * 2;
          spin[i] += (gap * stiff - spin[i] * damp) * step;
          turn[i] += spin[i] * step;
        }
        const strength = Math.min(1, (span * span * 0.03) / Math.min(a2, b2));
        const hot = Math.min(1, Math.max(near, strength * v.glow));
        const alpha = Math.min(1, v.opacity * (0.5 + 0.5 * strength) + hot * 0.55);
        const tone: RGB = [color[0] + (accent[0] - color[0]) * hot, color[1] + (accent[1] - color[1]) * hot, color[2] + (accent[2] - color[2]) * hot];
        const tipX = Math.cos(turn[i]) * half, tipY = Math.sin(turn[i]) * half;
        // One half is brighter, so a needle reads as pointing somewhere, not only lying there.
        ctx.strokeStyle = rgba(tone, alpha * 0.4);
        ctx.beginPath();
        ctx.moveTo(x - tipX, y - tipY);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.strokeStyle = rgba(tone, alpha);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + tipX, y + tipY);
        ctx.stroke();
      }
    },
    dispose: pointer.dispose,
  };
}

/** A grid of needles that swing toward a drifting magnet and the pointer, behind content. */
export function CompassBackground({
  className,
  color = COMPASS_BACKGROUND_DEFAULTS.color,
  accentColor = COMPASS_BACKGROUND_DEFAULTS.accentColor,
  speed = COMPASS_BACKGROUND_DEFAULTS.speed,
  interactive = COMPASS_BACKGROUND_DEFAULTS.interactive,
  spacing = COMPASS_BACKGROUND_DEFAULTS.spacing,
  needleLength = COMPASS_BACKGROUND_DEFAULTS.needleLength,
  lineWidth = COMPASS_BACKGROUND_DEFAULTS.lineWidth,
  magnet = COMPASS_BACKGROUND_DEFAULTS.magnet,
  stiffness = COMPASS_BACKGROUND_DEFAULTS.stiffness,
  damping = COMPASS_BACKGROUND_DEFAULTS.damping,
  opacity = COMPASS_BACKGROUND_DEFAULTS.opacity,
  glow = COMPASS_BACKGROUND_DEFAULTS.glow,
  pointerRadius = COMPASS_BACKGROUND_DEFAULTS.pointerRadius,
}: CompassBackgroundProps) {
  return (
    <CanvasLayer
      slot="compass-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ interactive, spacing, needleLength, lineWidth, magnet, stiffness, damping, opacity, glow, pointerRadius }}
      scene={compassScene}
    />
  );
}
