"use client";

import { type CanvasScene, CanvasLayer } from "./kit/canvas-layer";
import { trackPointer } from "./kit/pointer";
import { rgba } from "./kit/rgba";

export interface WavesBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the lines: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the accent lines. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast the waves roll, as a multiple of their natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether lines near the pointer bow away from it. @defaultValue true */
  interactive?: boolean;
  /** How many lines are stacked down the height, from 6 to 80. @defaultValue 24 */
  lines?: number;
  /** How far a line swings up and down, in pixels, from 0 to 80. @defaultValue 44 */
  amplitude?: number;
  /** How many waves fit across the width, from 0.2 to 6. @defaultValue 1.4 */
  waves?: number;
  /** The width of a line, in pixels, from 0.5 to 3. @defaultValue 1 */
  lineWidth?: number;
  /** How opaque the lines are, from 0.03 to 0.6. @defaultValue 0.16 */
  opacity?: number;
  /** Every how many lines one is in the accent color, from 0 (none) to 20. @defaultValue 6 */
  accentEvery?: number;
  /** How far the pointer reaches, in pixels, from 0 (off) to 400. @defaultValue 160 */
  pointerRadius?: number;
  /** How far lines part around the pointer, in pixels, from 0 to 120. @defaultValue 40 */
  part?: number;
}

export const WAVES_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  lines: 24,
  amplitude: 44,
  waves: 1.4,
  lineWidth: 1,
  opacity: 0.16,
  accentEvery: 6,
  pointerRadius: 160,
  part: 40,
} as const;

type WavesSettings = Required<Omit<WavesBackgroundProps, "className" | "color" | "accentColor" | "speed">>;

const WAVE_PACE = 0.35;
const STEP = 8;

function wavesScene(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, read: () => WavesSettings): CanvasScene {
  const pointer = trackPointer(canvas);
  return {
    frame(t, _dt, { width: w, height: h }, colors, real) {
      pointer.ease(real, 6);
      const { interactive, lines, amplitude, waves, lineWidth, opacity, accentEvery, pointerRadius, part } = read();
      const count = Math.max(1, Math.round(lines));
      const gap = h / (count + 1);
      // `waves` counts waves across the width, so the look holds at any width.
      const f = (waves * Math.PI * 2) / Math.max(1, w);
      const every = Math.round(accentEvery);
      const { sx, sy } = pointer.p;
      const on = interactive ? pointer.p.on : 0;
      ctx.lineWidth = lineWidth;
      ctx.lineJoin = "round";
      for (let i = 0; i < count; i++) {
        const base = gap * (i + 1);
        const phase = i * 0.35;
        const accent = every > 0 && i % Math.max(2, every) === 0;
        ctx.strokeStyle = accent ? rgba(colors.accent, Math.min(1, opacity * 2.2)) : rgba(colors.color, opacity);
        ctx.beginPath();
        for (let x = -STEP; x <= w + STEP; x += STEP) {
          let y = base + Math.sin(x * f + t * WAVE_PACE + phase) * amplitude + Math.sin(x * f * 2.3 - t * WAVE_PACE * 0.7 + phase * 1.7) * amplitude * 0.35;
          if (on > 0.001 && pointerRadius > 0) {
            const dx = x - sx;
            const dy = y - sy;
            const fall = Math.exp(-(dx * dx + dy * dy) / (pointerRadius * pointerRadius)) * on;
            // dy / (|dy| + 24) eases through zero, so a line passing right under the pointer bends instead of snapping.
            y += (dy / (Math.abs(dy) + 24)) * fall * part;
          }
          if (x === -STEP) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    },
    dispose() {
      pointer.dispose();
    },
  };
}

/** Stacked lines rolling in slow waves, parting around the pointer, behind content. */
export function WavesBackground({
  className,
  color = WAVES_BACKGROUND_DEFAULTS.color,
  accentColor = WAVES_BACKGROUND_DEFAULTS.accentColor,
  speed = WAVES_BACKGROUND_DEFAULTS.speed,
  interactive = WAVES_BACKGROUND_DEFAULTS.interactive,
  lines = WAVES_BACKGROUND_DEFAULTS.lines,
  amplitude = WAVES_BACKGROUND_DEFAULTS.amplitude,
  waves = WAVES_BACKGROUND_DEFAULTS.waves,
  lineWidth = WAVES_BACKGROUND_DEFAULTS.lineWidth,
  opacity = WAVES_BACKGROUND_DEFAULTS.opacity,
  accentEvery = WAVES_BACKGROUND_DEFAULTS.accentEvery,
  pointerRadius = WAVES_BACKGROUND_DEFAULTS.pointerRadius,
  part = WAVES_BACKGROUND_DEFAULTS.part,
}: WavesBackgroundProps) {
  return (
    <CanvasLayer
      slot="waves-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ interactive, lines, amplitude, waves, lineWidth, opacity, accentEvery, pointerRadius, part }}
      scene={wavesScene}
    />
  );
}
