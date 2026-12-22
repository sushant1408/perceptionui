"use client";

import { type CanvasScene, CanvasLayer } from "./kit/canvas-layer";
import { trackPointer } from "./kit/pointer";
import { rgba } from "./kit/rgba";

export interface ConstellationBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the points and links: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the links to the pointer. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast the points drift, as a multiple of 10 pixels per second, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether the points lean toward the pointer and link up to it. @defaultValue true */
  interactive?: boolean;
  /** How many points there are, from 10 to 300. Links grow with the square of this. @defaultValue 90 */
  points?: number;
  /** How close two points must pass to link, in pixels, from 40 to 260. @defaultValue 130 */
  linkDistance?: number;
  /** The radius of a point, in pixels, from 0.5 to 4. @defaultValue 1.4 */
  dotSize?: number;
  /** The width of a link, in pixels, from 0.3 to 2.5. @defaultValue 0.8 */
  lineWidth?: number;
  /** How opaque the links are at their shortest, from 0.03 to 0.6. @defaultValue 0.16 */
  opacity?: number;
  /** How far the pointer reaches, in pixels, from 0 (off) to 500. @defaultValue 220 */
  pointerRadius?: number;
  /** How strongly points lean toward the pointer, from 0 to 3. @defaultValue 0.6 */
  pull?: number;
}

export const CONSTELLATION_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  points: 90,
  linkDistance: 130,
  dotSize: 1.4,
  lineWidth: 0.8,
  opacity: 0.16,
  pointerRadius: 220,
  pull: 0.6,
} as const;

type ConstellationSettings = Required<Omit<ConstellationBackgroundProps, "className" | "color" | "accentColor" | "speed">>;
type Star = { x: number; y: number; vx: number; vy: number };

const DRIFT = 10;

function constellationScene(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, read: () => ConstellationSettings): CanvasScene {
  const pointer = trackPointer(canvas);
  let stars: Star[] = [];
  let size = { width: 0, height: 0 };
  const populate = () => {
    const target = Math.max(0, Math.round(read().points));
    while (stars.length < target) {
      const angle = Math.random() * Math.PI * 2;
      stars.push({ x: Math.random() * size.width, y: Math.random() * size.height, vx: Math.cos(angle), vy: Math.sin(angle) });
    }
    stars.length = target;
  };
  return {
    resize(next) {
      // A box that grows or shrinks keeps its points, stretched to the new size.
      const fresh = size.width <= 1 || size.height <= 1;
      const kx = next.width / Math.max(1, size.width);
      const ky = next.height / Math.max(1, size.height);
      size = next;
      if (fresh) stars = [];
      for (const s of stars) {
        s.x *= kx;
        s.y *= ky;
      }
      populate();
    },
    frame(_t, dt, { width: w, height: h }, colors, real) {
      populate();
      pointer.ease(real, 8);
      const { interactive, linkDistance, dotSize, lineWidth, opacity, pointerRadius, pull } = read();
      const { sx, sy } = pointer.p;
      const on = interactive ? pointer.p.on : 0;
      for (const s of stars) {
        s.x += s.vx * DRIFT * dt;
        s.y += s.vy * DRIFT * dt;
        // Within reach, points lean toward the pointer, gently, then drift on.
        const dx = sx - s.x;
        const dy = sy - s.y;
        const d = Math.hypot(dx, dy);
        if (on > 0.01 && d < pointerRadius && d > 1) {
          const f = (1 - d / pointerRadius) * pull * on * real;
          s.x += dx * f;
          s.y += dy * f;
        }
        if (s.x < -20) s.x = w + 20;
        if (s.x > w + 20) s.x = -20;
        if (s.y < -20) s.y = h + 20;
        if (s.y > h + 20) s.y = -20;
      }
      ctx.lineWidth = lineWidth;
      const link2 = linkDistance * linkDistance;
      const reach = linkDistance * 1.4;
      for (let i = 0; i < stars.length; i++) {
        const a = stars[i];
        for (let j = i + 1; j < stars.length; j++) {
          const b = stars[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > link2) continue;
          ctx.strokeStyle = rgba(colors.color, opacity * (1 - Math.sqrt(d2) / linkDistance));
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        const pd = Math.hypot(a.x - sx, a.y - sy);
        if (on > 0.01 && pd < reach) {
          ctx.strokeStyle = rgba(colors.accent, Math.min(1, opacity * 1.8 * (1 - pd / reach) * on));
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        }
      }
      ctx.fillStyle = rgba(colors.color, Math.min(1, opacity * 2.4));
      for (const s of stars) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, dotSize, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    dispose() {
      pointer.dispose();
    },
  };
}

/** Drifting points joined by lines when they pass close, linking up to the pointer, behind content. */
export function ConstellationBackground({
  className,
  color = CONSTELLATION_BACKGROUND_DEFAULTS.color,
  accentColor = CONSTELLATION_BACKGROUND_DEFAULTS.accentColor,
  speed = CONSTELLATION_BACKGROUND_DEFAULTS.speed,
  interactive = CONSTELLATION_BACKGROUND_DEFAULTS.interactive,
  points = CONSTELLATION_BACKGROUND_DEFAULTS.points,
  linkDistance = CONSTELLATION_BACKGROUND_DEFAULTS.linkDistance,
  dotSize = CONSTELLATION_BACKGROUND_DEFAULTS.dotSize,
  lineWidth = CONSTELLATION_BACKGROUND_DEFAULTS.lineWidth,
  opacity = CONSTELLATION_BACKGROUND_DEFAULTS.opacity,
  pointerRadius = CONSTELLATION_BACKGROUND_DEFAULTS.pointerRadius,
  pull = CONSTELLATION_BACKGROUND_DEFAULTS.pull,
}: ConstellationBackgroundProps) {
  return (
    <CanvasLayer
      slot="constellation-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ interactive, points, linkDistance, dotSize, lineWidth, opacity, pointerRadius, pull }}
      scene={constellationScene}
    />
  );
}
