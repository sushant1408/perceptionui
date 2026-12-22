"use client";

import { type CanvasScene, CanvasLayer } from "./kit/canvas-layer";
import { trackPointer } from "./kit/pointer";
import { rgba } from "./kit/rgba";

export interface StarfieldBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the stars: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of some of the stars. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether the center steers toward the pointer. @defaultValue true */
  interactive?: boolean;
  /** How many stars there are, from 20 to 2000. @defaultValue 520 */
  stars?: number;
  /** How long the trail behind a star is, from 0 to 10: 0 is a point. @defaultValue 0.25 */
  streak?: number;
  /** The size of a star, in pixels, from 0.3 to 4. @defaultValue 1.3 */
  starSize?: number;
  /** How opaque the stars are, from 0.05 to 1. @defaultValue 0.55 */
  opacity?: number;
  /** The share of stars in the accent color, from 0 to 1. @defaultValue 0.12 */
  accentShare?: number;
  /** Where the stars come from across the area, from 0 to 1: 0 is the left edge, 1 the right. @defaultValue 0.5 */
  originX?: number;
  /** Where the stars come from down the area, from 0 to 1: 0 is the top edge, 1 the bottom. @defaultValue 0.5 */
  originY?: number;
  /** How far that point moves toward the pointer, from 0 to 1. @defaultValue 0.12 */
  steer?: number;
}

export const STARFIELD_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  stars: 520,
  streak: 0.25,
  starSize: 1.3,
  opacity: 0.55,
  accentShare: 0.12,
  originX: 0.5,
  originY: 0.5,
  steer: 0.12,
} as const;

type StarfieldSettings = Required<Omit<StarfieldBackgroundProps, "className" | "color" | "accentColor" | "speed">>;

type Star = { x: number; y: number; z: number; tone: number; size: number };

const PACE = 0.05;
const FAR = 1;
const NEAR = 0.04;

// Stars on straight paths toward the viewer. Each is drawn from where it was to where it is, so a slow
// field is points and a fast one is streaks.
function starfieldScene(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, read: () => StarfieldSettings): CanvasScene {
  const pointer = trackPointer(canvas);
  const stars: Star[] = [];
  const place = (star: Star, z: number) => {
    // Even over the area, but clear of the very middle, where a star would grow straight at the reader.
    const angle = Math.random() * Math.PI * 2;
    const r = Math.sqrt(0.004 + Math.random() * 0.996) * 1.1;
    return Object.assign(star, { x: Math.cos(angle) * r, y: Math.sin(angle) * r, z, tone: Math.random(), size: 0.6 + Math.random() * 0.8 });
  };
  return {
    frame(_t, dt, { width: w, height: h }, colors, real) {
      const { interactive, stars: total, streak, starSize, opacity, accentShare, originX, originY, steer } = read();
      const count = Math.max(0, Math.round(total));
      while (stars.length < count) stars.push(place({} as Star, NEAR + Math.random() * (FAR - NEAR)));
      stars.length = count;
      pointer.ease(real, 2.5);
      const { x: px, y: py } = pointer.within(w, h);
      const on = interactive ? pointer.p.on : 0;
      const cx = w * originX + (px - w * originX) * steer * on;
      const cy = h * originY + (py - h * originY) * steer * on;
      const reach = Math.hypot(w, h) * 0.112;
      ctx.lineCap = "round";
      for (const s of stars) {
        s.z -= dt * PACE;
        if (s.z < NEAR) place(s, FAR);
        const x = cx + (s.x * reach) / s.z;
        const y = cy + (s.y * reach) / s.z;
        if (x < -80 || x > w + 80 || y < -80 || y > h + 80) {
          if (s.z < 0.5) place(s, FAR);
          continue;
        }
        const tail = reach / Math.min(1.2, s.z * (1 + streak * 0.1));
        const near = 1 - s.z;
        // In from the distance, and out before it would pass the reader.
        const fade = Math.min(1, (FAR - s.z) * 5, (s.z - NEAR) * 25);
        ctx.strokeStyle = rgba(s.tone < accentShare ? colors.accent : colors.color, Math.min(1, fade * opacity * (0.35 + near * 0.9)));
        ctx.lineWidth = starSize * s.size * (0.5 + near * 1.1);
        ctx.beginPath();
        ctx.moveTo(cx + s.x * tail, cy + s.y * tail);
        // A hair of length, so a star with no streak still draws its round caps.
        ctx.lineTo(x, y + 0.01);
        ctx.stroke();
      }
    },
    dispose: pointer.dispose,
  };
}

/** Stars drifting toward the viewer, streaking when they are fast, behind content. */
export function StarfieldBackground({
  className,
  color = STARFIELD_BACKGROUND_DEFAULTS.color,
  accentColor = STARFIELD_BACKGROUND_DEFAULTS.accentColor,
  speed = STARFIELD_BACKGROUND_DEFAULTS.speed,
  interactive = STARFIELD_BACKGROUND_DEFAULTS.interactive,
  stars = STARFIELD_BACKGROUND_DEFAULTS.stars,
  streak = STARFIELD_BACKGROUND_DEFAULTS.streak,
  starSize = STARFIELD_BACKGROUND_DEFAULTS.starSize,
  opacity = STARFIELD_BACKGROUND_DEFAULTS.opacity,
  accentShare = STARFIELD_BACKGROUND_DEFAULTS.accentShare,
  originX = STARFIELD_BACKGROUND_DEFAULTS.originX,
  originY = STARFIELD_BACKGROUND_DEFAULTS.originY,
  steer = STARFIELD_BACKGROUND_DEFAULTS.steer,
}: StarfieldBackgroundProps) {
  return (
    <CanvasLayer
      slot="starfield-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ interactive, stars, streak, starSize, opacity, accentShare, originX, originY, steer }}
      scene={starfieldScene}
    />
  );
}
