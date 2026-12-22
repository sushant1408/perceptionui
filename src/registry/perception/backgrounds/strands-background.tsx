"use client";

import { type CanvasScene, CanvasLayer } from "./kit/canvas-layer";
import type { RGB } from "./kit/colors";
import { trackPointer } from "./kit/pointer";
import { rgba } from "./kit/rgba";

export interface StrandsBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the threads: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color where the ribbon turns edge on. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether the ribbon sways toward the pointer. @defaultValue true */
  interactive?: boolean;
  /** How many threads there are, from 2 to 160. @defaultValue 70 */
  strands?: number;
  /** How wide the ribbon is, as a share of the shorter side, from 0.02 to 1. @defaultValue 0.26 */
  width?: number;
  /** How often the ribbon turns over, from 0 to 4. @defaultValue 0.9 */
  twist?: number;
  /** How far the ribbon folds over itself as it turns, from 0 to 1.5. At 0 it pinches to a point. @defaultValue 0.35 */
  fold?: number;
  /** How far the ribbon rises and falls, from 0 to 0.8. @defaultValue 0.2 */
  wave?: number;
  /** How thick a thread is, in pixels, from 0.25 to 4. @defaultValue 1 */
  lineWidth?: number;
  /** The direction the ribbon runs, in degrees, from -90 to 90: 0 is level. @defaultValue -12 */
  angle?: number;
  /** Where the ribbon crosses, from 0 to 1: 0 is the top edge, 1 the bottom. @defaultValue 0.5 */
  originY?: number;
  /** How opaque the threads are, from 0 to 1. @defaultValue 0.2 */
  opacity?: number;
  /** How strongly the accent color shows where the ribbon turns, from 0 to 1. @defaultValue 0.8 */
  highlight?: number;
  /** How far the ribbon sways toward the pointer, from 0 to 2. @defaultValue 0.5 */
  follow?: number;
}

export const STRANDS_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  strands: 70,
  width: 0.26,
  twist: 0.9,
  fold: 0.35,
  wave: 0.2,
  lineWidth: 1,
  angle: -12,
  originY: 0.5,
  opacity: 0.2,
  highlight: 0.8,
  follow: 0.5,
} as const;

type StrandsSettings = Required<Omit<StrandsBackgroundProps, "className" | "color" | "accentColor" | "speed">>;

const STOPS = 28;
const MAX_STOPS = 160;
const MAX_POINTS = 400;

// One ribbon of fine threads that twists as it crosses. Threads never bend on their own: the ribbon turns,
// and they bunch where it is edge on.
function strandsScene(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, read: () => StrandsSettings): CanvasScene {
  const pointer = trackPointer(canvas);
  return {
    frame(t, _dt, { width: w, height: h }, { color, accent }, real) {
      if (w <= 1 || h <= 1) return;
      const v = read();
      pointer.ease(real, 2);
      const angle = (v.angle * Math.PI) / 180;
      const reach = (Math.abs(Math.cos(angle)) * w + Math.abs(Math.sin(angle)) * h) / 2 + 40;
      const span = Math.min(w, h);
      const count = Math.max(1, Math.round(v.strands));
      // How far the pointer is to one side of the ribbon, whichever way it lies.
      const at = pointer.within(w, h);
      const aside = ((at.y - h * v.originY) / h) * Math.cos(angle) - (at.x / w - 0.5) * Math.sin(angle);
      const sway = v.interactive ? aside * pointer.p.on * v.follow * span * 0.35 : 0;
      // A long, tight twist needs more samples, or it zigzags and the accent misses the folds.
      const halfTurns = ((2 * reach) / span) * v.twist;
      const points = Math.round(Math.min(MAX_POINTS, Math.max(40, reach / 7, halfTurns * 18)));
      const stops = Math.round(Math.min(MAX_STOPS, Math.max(STOPS, halfTurns * 8)));
      // The ribbon's middle line and how far it has turned, along its length.
      const path = Array.from({ length: points + 1 }, (_, i) => {
        const x = -reach + (2 * reach * i) / points;
        const u = x / span;
        const turn = u * v.twist * Math.PI + t * 0.42 + 0.9 * Math.sin(u * 1.3 - t * 0.19);
        const rise = span * v.wave * (0.62 * Math.sin(u * 1.9 + t * 0.34) + 0.38 * Math.sin(u * 3.1 - t * 0.23 + 2));
        return { x, turn, mid: rise + sway * Math.cos((x / reach) * 1.4) };
      });
      ctx.save();
      ctx.translate(w / 2, h * v.originY);
      ctx.rotate(angle);
      const paint = ctx.createLinearGradient(-reach, 0, reach, 0);
      for (let s = 0; s <= stops; s++) {
        const k = s / stops;
        // Edge on, the threads pile up, so each goes quieter there and the accent takes over.
        const flat = Math.abs(Math.cos(path[Math.round(k * points)].turn));
        const hot = (1 - flat) ** 2 * v.highlight;
        const ends = Math.min(1, Math.min(k, 1 - k) * 6);
        const tone: RGB = [color[0] + (accent[0] - color[0]) * hot, color[1] + (accent[1] - color[1]) * hot, color[2] + (accent[2] - color[2]) * hot];
        paint.addColorStop(k, rgba(tone, Math.min(1, (v.opacity * (0.3 + 0.7 * flat) + hot * 0.16) * ends)));
      }
      ctx.strokeStyle = paint;
      ctx.lineWidth = v.lineWidth;
      const wide = span * v.width;
      for (let n = 0; n < count; n++) {
        const u = count > 1 ? (n / (count - 1)) * 2 - 1 : 0;
        ctx.beginPath();
        for (const { x, turn, mid } of path) {
          // Each thread sits a little behind the one before, so the ribbon folds over instead of pinching to a point.
          ctx.lineTo(x, mid + wide * (u * Math.cos(turn) + v.fold * Math.sin(turn + u * 1.2) * 0.5));
        }
        ctx.stroke();
      }
      ctx.restore();
    },
    dispose: pointer.dispose,
  };
}

/** One ribbon of fine threads that twists as it crosses, behind content. */
export function StrandsBackground({
  className,
  color = STRANDS_BACKGROUND_DEFAULTS.color,
  accentColor = STRANDS_BACKGROUND_DEFAULTS.accentColor,
  speed = STRANDS_BACKGROUND_DEFAULTS.speed,
  interactive = STRANDS_BACKGROUND_DEFAULTS.interactive,
  strands = STRANDS_BACKGROUND_DEFAULTS.strands,
  width = STRANDS_BACKGROUND_DEFAULTS.width,
  twist = STRANDS_BACKGROUND_DEFAULTS.twist,
  fold = STRANDS_BACKGROUND_DEFAULTS.fold,
  wave = STRANDS_BACKGROUND_DEFAULTS.wave,
  lineWidth = STRANDS_BACKGROUND_DEFAULTS.lineWidth,
  angle = STRANDS_BACKGROUND_DEFAULTS.angle,
  originY = STRANDS_BACKGROUND_DEFAULTS.originY,
  opacity = STRANDS_BACKGROUND_DEFAULTS.opacity,
  highlight = STRANDS_BACKGROUND_DEFAULTS.highlight,
  follow = STRANDS_BACKGROUND_DEFAULTS.follow,
}: StrandsBackgroundProps) {
  return (
    <CanvasLayer
      slot="strands-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ interactive, strands, width, twist, fold, wave, lineWidth, angle, originY, opacity, highlight, follow }}
      scene={strandsScene}
    />
  );
}
