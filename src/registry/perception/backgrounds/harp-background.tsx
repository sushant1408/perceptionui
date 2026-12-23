"use client";

import { type CanvasScene, CanvasLayer } from "./kit/canvas-layer";
import { createGuide } from "./kit/guide";
import { oncePer } from "./kit/once";
import { rgba } from "./kit/rgba";

export interface HarpBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the strings: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the strings that are ringing. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether the pointer plucks the strings. When off only the wandering does. @defaultValue true */
  interactive?: boolean;
  /** The space between two strings, in pixels, from 8 to 140. @defaultValue 30 */
  spacing?: number;
  /** How far a string is pulled before it lets go, in pixels, from 2 to 90. @defaultValue 27 */
  catchDistance?: number;
  /** How tight the strings are, from 0.02 to 0.9. Tighter rings faster. @defaultValue 0.42 */
  tension?: number;
  /** How soon a string falls quiet, from 0.1 to 10. @defaultValue 1 */
  damping?: number;
  /** The width of a string, in pixels, from 0.5 to 6. @defaultValue 1 */
  lineWidth?: number;
  /** How bright a ringing string is, from 0 to 1. @defaultValue 0.6 */
  glow?: number;
  /** How opaque a string at rest is, from 0.02 to 1. @defaultValue 0.18 */
  opacity?: number;
  /** How fast something wanders across the strings when no pointer is over them, as a multiple of its natural pace, from 0 to 3. At 0 nothing does. @defaultValue 0.7 */
  wander?: number;
}

export const HARP_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  spacing: 30,
  catchDistance: 27,
  tension: 0.42,
  damping: 1,
  lineWidth: 1,
  glow: 0.6,
  opacity: 0.18,
  wander: 0.7,
} as const;

type HarpSettings = Required<Omit<HarpBackgroundProps, "className" | "color" | "accentColor">>;

type HarpString = { bend: Float32Array; pace: Float32Array; held: boolean; at: number; heat: number };

const STEP = 1 / 240;
// Points along a string, both ends included.
const POINTS = 42;

// Each string is a row of points pulling on their neighbors, which is all a wave needs.
function harpScene(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, read: () => HarpSettings): CanvasScene {
  const guide = createGuide(canvas);
  const first = oncePer();
  let strings: HarpString[] = [];
  let owed = 0;
  const fit = (w: number) => {
    const { spacing } = read();
    const n = Math.max(2, Math.floor(w / spacing));
    if (strings.length !== n) strings = Array.from({ length: n }, (_, i) => strings[i] ?? { bend: new Float32Array(POINTS), pace: new Float32Array(POINTS), held: false, at: 0.5, heat: 0 });
    return (w - (n - 1) * spacing) / 2;
  };
  const pluck = (seconds: number, w: number, h: number, wander: number, interactive: boolean) => {
    const v = read();
    const left = fit(w);
    const { g } = guide;
    guide.step(seconds, w, h, { wander, rate: 22, interactive });
    strings.forEach((string, i) => {
      const x = left + i * v.spacing;
      if (g.active && g.px !== g.x && (g.px - x) * (g.x - x) <= 0) {
        string.held = true;
        string.at = Math.min(0.94, Math.max(0.06, g.y / Math.max(1, h)));
      }
      if (!string.held) return;
      const pull = g.x - x;
      // Past the catch distance it lets go. A quick pointer gets there within one frame, so the
      // string is still pulled that far before it is let go.
      const slips = !g.active || Math.abs(pull) > v.catchDistance;
      const reach = Math.sign(pull) * Math.min(v.catchDistance, Math.abs(pull));
      const ease = slips ? 1 : 1 - Math.exp(-seconds * 100);
      for (let j = 1; j < POINTS - 1; j++) {
        const y = j / (POINTS - 1);
        const shape = y < string.at ? y / string.at : (1 - y) / (1 - string.at);
        if (g.active) string.bend[j] += (reach * shape - string.bend[j]) * ease;
        string.pace[j] = 0;
      }
      string.heat = Math.min(1, string.heat + seconds * 12);
      if (slips) string.held = false;
    });
  };
  const ring = () => {
    const v = read();
    const n = strings.length;
    strings.forEach(({ bend, pace, held }, i) => {
      if (held) return;
      const string = strings[i];
      // Thinner strings to the right: they ring faster and fall quiet sooner.
      const pull = v.tension * (0.5 + 0.5 * (i / n));
      const keep = 1 - v.damping * (0.7 + 0.6 * (i / n)) * STEP;
      let widest = 0;
      for (let j = 1; j < POINTS - 1; j++) pace[j] = (pace[j] + (bend[j - 1] + bend[j + 1] - 2 * bend[j]) * pull) * keep;
      for (let j = 1; j < POINTS - 1; j++) {
        bend[j] += pace[j];
        widest = Math.max(widest, Math.abs(bend[j]));
      }
      string.heat += (Math.min(1, widest / 9) - string.heat) * 0.03;
    });
  };
  return {
    frame(_t, dt, { width, height }, { color, accent }, real, still) {
      const v = read();
      if (!still) {
        // At speed 0 nothing would let a string go again, so none is caught.
        if (v.speed > 0) pluck(real, width, height, v.wander * v.speed, v.interactive);
        owed = Math.min(owed + dt, 36 * STEP);
        for (; owed >= STEP; owed -= STEP) ring();
      } else if (first([v.spacing, v.catchDistance, v.tension, v.damping, v.wander].join(), width, height)) {
        strings = [];
        guide.reset();
        for (let i = 0; i < 1100; i++) {
          pluck(STEP, width, height, v.wander, false);
          ring();
        }
      }
      const left = fit(width);
      strings.forEach(({ bend, held, heat }, i) => {
        const x = left + i * v.spacing;
        const draw = (side: number) => {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          for (let j = 1; j < POINTS - 1; j++) ctx.quadraticCurveTo(x + bend[j] * side, (j / (POINTS - 1)) * height, x + ((bend[j] + bend[j + 1]) / 2) * side, ((j + 0.5) / (POINTS - 1)) * height);
          ctx.lineTo(x, height);
          ctx.stroke();
        };
        ctx.lineWidth = v.lineWidth * (1.5 - (0.8 * i) / strings.length);
        ctx.strokeStyle = rgba(color, v.opacity * (1 - heat * 0.6));
        draw(1);
        if (heat < 0.02) return;
        ctx.strokeStyle = rgba(accent, v.glow * heat);
        draw(1);
        if (held) return;
        // The eye sees both ends of a quick swing at once.
        ctx.strokeStyle = rgba(accent, v.glow * heat * 0.25);
        draw(-1);
      });
    },
    dispose: guide.dispose,
  };
}

/** Taut strings from top to bottom that ring when the pointer crosses them, behind content. */
export function HarpBackground({
  className,
  color = HARP_BACKGROUND_DEFAULTS.color,
  accentColor = HARP_BACKGROUND_DEFAULTS.accentColor,
  speed = HARP_BACKGROUND_DEFAULTS.speed,
  interactive = HARP_BACKGROUND_DEFAULTS.interactive,
  spacing = HARP_BACKGROUND_DEFAULTS.spacing,
  catchDistance = HARP_BACKGROUND_DEFAULTS.catchDistance,
  tension = HARP_BACKGROUND_DEFAULTS.tension,
  damping = HARP_BACKGROUND_DEFAULTS.damping,
  lineWidth = HARP_BACKGROUND_DEFAULTS.lineWidth,
  glow = HARP_BACKGROUND_DEFAULTS.glow,
  opacity = HARP_BACKGROUND_DEFAULTS.opacity,
  wander = HARP_BACKGROUND_DEFAULTS.wander,
}: HarpBackgroundProps) {
  return (
    <CanvasLayer
      slot="harp-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ speed, interactive, spacing, catchDistance, tension, damping, lineWidth, glow, opacity, wander }}
      scene={harpScene}
    />
  );
}
