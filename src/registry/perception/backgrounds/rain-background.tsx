"use client";

import { type CanvasScene, CanvasLayer } from "./kit/canvas-layer";
import { rgba } from "./kit/rgba";

export interface RainBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the rings: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the accent rings. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast rings spread, as a multiple of 60 pixels per second, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** How many drops land each second, from 0.1 to 8. @defaultValue 1.4 */
  dropsPerSecond?: number;
  /** How far a ring spreads before it fades out, in pixels, from 40 to 600. @defaultValue 220 */
  reach?: number;
  /** How many rings each drop sends out, from 1 to 8. @defaultValue 3 */
  rings?: number;
  /** The gap between a drop's rings, in pixels, from 6 to 80. @defaultValue 22 */
  ringGap?: number;
  /** The width of a ring, in pixels, from 0.5 to 3. @defaultValue 1 */
  lineWidth?: number;
  /** How opaque a fresh ring is, from 0.05 to 1. @defaultValue 0.35 */
  opacity?: number;
  /** The share of drops in the accent color, from 0 to 1. @defaultValue 0.2 */
  accentShare?: number;
}

export const RAIN_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  dropsPerSecond: 1.4,
  reach: 220,
  rings: 3,
  ringGap: 22,
  lineWidth: 1,
  opacity: 0.35,
  accentShare: 0.2,
} as const;

type RainSettings = Required<Omit<RainBackgroundProps, "className" | "color" | "accentColor" | "speed">>;
type Drop = { x: number; y: number; born: number; accent: boolean };

const SPREAD = 60;

function rainScene(ctx: CanvasRenderingContext2D, _canvas: HTMLCanvasElement, read: () => RainSettings): CanvasScene {
  let drops: Drop[] = [];
  let size = { width: 0, height: 0 };
  let now = 0;
  let debt = 0;
  const drop = (born: number) => drops.push({ x: Math.random() * size.width, y: Math.random() * size.height, born, accent: Math.random() < read().accentShare });
  return {
    resize(next) {
      // A box that grows or shrinks keeps its rings, moved with it. Only the first real size opens
      // with rings already spreading.
      const fresh = size.width <= 1 || size.height <= 1;
      const kx = next.width / Math.max(1, size.width);
      const ky = next.height / Math.max(1, size.height);
      size = next;
      if (!fresh) {
        for (const d of drops) {
          d.x *= kx;
          d.y *= ky;
        }
        return;
      }
      drops = [];
      for (let i = 0; i < 8; i++) drop(now - (Math.random() * read().reach) / SPREAD);
    },
    frame(t, dt, _size, colors) {
      now = t;
      const { dropsPerSecond, reach, rings, ringGap, lineWidth, opacity } = read();
      debt += dt * dropsPerSecond;
      while (debt >= 1) {
        drop(t);
        debt -= 1;
      }
      const count = Math.max(1, Math.round(rings));
      const life = (reach + count * ringGap) / SPREAD;
      drops = drops.filter((d) => t - d.born < life);
      ctx.lineWidth = lineWidth;
      for (const d of drops) {
        const age = t - d.born;
        for (let r = 0; r < count; r++) {
          const radius = age * SPREAD - r * ringGap;
          if (radius <= 0 || radius > reach) continue;
          // Each ring fades as it widens, and the inner ones are fainter than the first.
          const fade = (1 - radius / reach) ** 1.5 * (1 - r / (count + 1));
          ctx.strokeStyle = rgba(d.accent ? colors.accent : colors.color, Math.min(1, opacity * fade * (d.accent ? 1.6 : 1)));
          ctx.beginPath();
          ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    },
  };
}

/** Rings spreading from random points, like drops landing on still water, behind content. */
export function RainBackground({
  className,
  color = RAIN_BACKGROUND_DEFAULTS.color,
  accentColor = RAIN_BACKGROUND_DEFAULTS.accentColor,
  speed = RAIN_BACKGROUND_DEFAULTS.speed,
  dropsPerSecond = RAIN_BACKGROUND_DEFAULTS.dropsPerSecond,
  reach = RAIN_BACKGROUND_DEFAULTS.reach,
  rings = RAIN_BACKGROUND_DEFAULTS.rings,
  ringGap = RAIN_BACKGROUND_DEFAULTS.ringGap,
  lineWidth = RAIN_BACKGROUND_DEFAULTS.lineWidth,
  opacity = RAIN_BACKGROUND_DEFAULTS.opacity,
  accentShare = RAIN_BACKGROUND_DEFAULTS.accentShare,
}: RainBackgroundProps) {
  return (
    <CanvasLayer
      slot="rain-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ dropsPerSecond, reach, rings, ringGap, lineWidth, opacity, accentShare }}
      scene={rainScene}
    />
  );
}
