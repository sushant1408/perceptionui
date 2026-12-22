"use client";

import { type CanvasScene, CanvasLayer } from "./kit/canvas-layer";
import type { RGB } from "./kit/colors";
import { trackPointer } from "./kit/pointer";
import { rgba } from "./kit/rgba";

export interface FieldBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the dots: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color dots take as they lift. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast the swell crosses the grid, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether dots lift near the pointer, and a click sends out a ripple. @defaultValue true */
  interactive?: boolean;
  /** The distance between dots, in pixels, from 12 to 48. @defaultValue 24 */
  spacing?: number;
  /** The radius of a resting dot, in pixels, from 0.5 to 3. @defaultValue 1.2 */
  dotSize?: number;
  /** How opaque a resting dot is, from 0.05 to 0.6. @defaultValue 0.18 */
  opacity?: number;
  /** How far the pointer reaches, in pixels, from 40 to 320. @defaultValue 140 */
  pointerRadius?: number;
  /** How much a dot grows as it lifts, from 0 to 3 times. @defaultValue 1.4 */
  lift?: number;
  /** How fast a click's ripple spreads, in pixels per second, from 0 (no ripples) to 1200. @defaultValue 520 */
  rippleSpeed?: number;
}

export const FIELD_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  spacing: 24,
  dotSize: 1.2,
  opacity: 0.18,
  pointerRadius: 140,
  lift: 1.4,
  rippleSpeed: 520,
} as const;

type FieldSettings = Required<Omit<FieldBackgroundProps, "className" | "color" | "accentColor" | "speed">>;

const RIPPLE_LIFE = 2.5;
const mixRGB = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

function fieldScene(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, read: () => FieldSettings): CanvasScene {
  const pointer = trackPointer(canvas);
  // Ripples answer a click, so they run on real time: a slowed or paused background still ripples.
  const ripples: { x: number; y: number; t: number }[] = [];
  let now = 0;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const onDown = (e: PointerEvent) => {
    const { interactive, rippleSpeed } = read();
    // A still frame can't play a ripple out; it would stay on screen, frozen.
    if (!interactive || rippleSpeed === 0 || still.matches) return;
    // Clicks meant for the content on top never ripple.
    if (e.target instanceof Element && e.target.closest("a, button, input, select, textarea, label, summary, [role=button]")) return;
    const r = canvas.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: now });
  };
  window.addEventListener("pointerdown", onDown);
  return {
    frame(t, _dt, { width, height }, colors, real) {
      now += real;
      const { interactive, spacing, dotSize, opacity, pointerRadius, lift: grow, rippleSpeed } = read();
      pointer.ease(real, 10);
      while (ripples.length && now - ripples[0].t > RIPPLE_LIFE) ripples.shift();
      const step = Math.max(4, spacing);
      const cols = Math.ceil(width / step) + 1;
      const rows = Math.ceil(height / step) + 1;
      const ox = (width - (cols - 1) * step) / 2;
      const oy = (height - (rows - 1) * step) / 2;
      const near = interactive ? pointer.p.on : 0;
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const x = ox + i * step;
          const y = oy + j * step;
          // A slow diagonal swell, so the grid breathes even when nobody touches it.
          const wave = Math.sin((x + y) * 0.006 - t * 0.8) * 0.5 + 0.5;
          const dx = x - pointer.p.sx;
          const dy = y - pointer.p.sy;
          let lift = near > 0 ? Math.exp(-(dx * dx + dy * dy) / (pointerRadius * pointerRadius)) * near : 0;
          for (const ripple of ripples) {
            const age = now - ripple.t;
            const d = Math.hypot(x - ripple.x, y - ripple.y);
            lift += Math.exp(-((d - age * rippleSpeed) ** 2) / 900) * (1 - age / RIPPLE_LIFE) * 0.8;
          }
          lift = Math.min(1, lift);
          const a = opacity + wave * 0.1 + lift * 0.7;
          ctx.fillStyle = lift > 0.04 ? rgba(mixRGB(colors.color, colors.accent, lift), a) : rgba(colors.color, a);
          ctx.beginPath();
          ctx.arc(x, y, dotSize * (1 + lift * grow), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
    dispose() {
      pointer.dispose();
      window.removeEventListener("pointerdown", onDown);
    },
  };
}

/** A dot grid with a slow swell; dots near the pointer lift into the accent color, and a click sends a ripple. */
export function FieldBackground({
  className,
  color = FIELD_BACKGROUND_DEFAULTS.color,
  accentColor = FIELD_BACKGROUND_DEFAULTS.accentColor,
  speed = FIELD_BACKGROUND_DEFAULTS.speed,
  interactive = FIELD_BACKGROUND_DEFAULTS.interactive,
  spacing = FIELD_BACKGROUND_DEFAULTS.spacing,
  dotSize = FIELD_BACKGROUND_DEFAULTS.dotSize,
  opacity = FIELD_BACKGROUND_DEFAULTS.opacity,
  pointerRadius = FIELD_BACKGROUND_DEFAULTS.pointerRadius,
  lift = FIELD_BACKGROUND_DEFAULTS.lift,
  rippleSpeed = FIELD_BACKGROUND_DEFAULTS.rippleSpeed,
}: FieldBackgroundProps) {
  return (
    <CanvasLayer
      slot="field-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ interactive, spacing, dotSize, opacity, pointerRadius, lift, rippleSpeed }}
      scene={fieldScene}
    />
  );
}
