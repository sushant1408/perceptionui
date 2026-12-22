"use client";

import { type CanvasScene, CanvasLayer } from "./kit/canvas-layer";
import { trackPointer } from "./kit/pointer";
import { rgba } from "./kit/rgba";

export interface SphereBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the dots: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the band of light. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether the globe turns toward the pointer. @defaultValue true */
  interactive?: boolean;
  /** How many dots there are, from 50 to 4000. @defaultValue 1400 */
  points?: number;
  /** The size of the globe, as a share of the shorter side, from 0.1 to 1.4. @defaultValue 0.4 */
  radius?: number;
  /** The radius of a dot, in pixels, from 0.3 to 5. Dots shrink with a small globe. @defaultValue 1.8 */
  dotSize?: number;
  /** How far the globe tips toward the viewer, in degrees, from -90 to 90. @defaultValue 22 */
  tilt?: number;
  /** How much larger the near side looks, from 0 to 1.5. @defaultValue 0.6 */
  perspective?: number;
  /** How opaque the dots on the near side are, from 0 to 1. @defaultValue 0.55 */
  opacity?: number;
  /** How opaque the dots on the far side are, as a share of the near side, from 0 to 1. @defaultValue 0.12 */
  backOpacity?: number;
  /** How wide the band of light is, from 0 to 1. At 0 there is none. @defaultValue 0.24 */
  bandWidth?: number;
  /** How bright the band of light is, from 0 to 1. @defaultValue 0.9 */
  glow?: number;
  /** Where the center is across the area, from 0 to 1: 0 is the left edge, 1 the right. @defaultValue 0.7 */
  originX?: number;
  /** Where the center is down the area, from 0 to 1.4: 0 is the top edge, 1 the bottom. @defaultValue 0.5 */
  originY?: number;
  /** How far the globe turns toward the pointer, from 0 to 1. @defaultValue 0.35 */
  follow?: number;
}

export const SPHERE_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  points: 1400,
  radius: 0.4,
  dotSize: 1.8,
  tilt: 22,
  perspective: 0.6,
  opacity: 0.55,
  backOpacity: 0.12,
  bandWidth: 0.24,
  glow: 0.9,
  originX: 0.7,
  originY: 0.5,
  follow: 0.35,
} as const;

type SphereSettings = Required<Omit<SphereBackgroundProps, "className" | "color" | "accentColor" | "speed">>;

const GOLDEN = Math.PI * (3 - Math.sqrt(5));

// Points spread evenly over a sphere, turning, with a band of light sweeping from pole to pole.
function sphereScene(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, read: () => SphereSettings): CanvasScene {
  const pointer = trackPointer(canvas);
  return {
    frame(t, _dt, { width: w, height: h }, { color, accent }, real) {
      const v = read();
      pointer.ease(real, 3);
      const R = Math.min(w, h) * v.radius;
      const cx = w * v.originX;
      const cy = h * v.originY;
      const at = pointer.within(w, h);
      const look = v.interactive ? pointer.p.on * v.follow : 0;
      const yaw = t * 0.18 + ((at.x - cx) / Math.max(1, w)) * look * 1.6;
      const pitch = (v.tilt * Math.PI) / 180 + ((at.y - cy) / Math.max(1, h)) * look * 1.2;
      const cosYaw = Math.cos(yaw), sinYaw = Math.sin(yaw), cosPitch = Math.cos(pitch), sinPitch = Math.sin(pitch);
      const count = Math.round(v.points);
      const band = Math.sin(t * 0.45) * 1.25;
      // Dots shrink with a small sphere, or they would crowd into a solid ball on a phone.
      const dot = v.dotSize * Math.min(1, Math.max(0.45, R / 320));
      for (let i = 0; i < count; i++) {
        const y0 = 1 - (2 * (i + 0.5)) / count;
        const ring = Math.sqrt(1 - y0 * y0);
        const x0 = Math.cos(i * GOLDEN) * ring;
        const z0 = Math.sin(i * GOLDEN) * ring;
        const x = x0 * cosYaw + z0 * sinYaw;
        const z1 = z0 * cosYaw - x0 * sinYaw;
        const y = y0 * cosPitch + z1 * sinPitch;
        const z = z1 * cosPitch - y0 * sinPitch;
        const near = 1 / (1 - z * v.perspective * 0.35);
        const front = (z + 1) / 2;
        const depth = v.backOpacity + (1 - v.backOpacity) * front * front;
        const lit = v.bandWidth > 0 ? Math.exp(-(((y0 - band) / Math.max(0.02, v.bandWidth)) ** 2)) : 0;
        const alpha = Math.min(1, depth * (v.opacity + lit * v.glow));
        if (alpha < 0.012) continue;
        ctx.fillStyle = rgba([color[0] + (accent[0] - color[0]) * lit, color[1] + (accent[1] - color[1]) * lit, color[2] + (accent[2] - color[2]) * lit], alpha);
        ctx.beginPath();
        ctx.arc(cx + x * R * near, cy + y * R * near, dot * near * (0.55 + front * 0.6) * (1 + lit * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }
    },
    dispose: pointer.dispose,
  };
}

/** A turning globe of dots with a band of light sweeping from pole to pole, behind content. */
export function SphereBackground({
  className,
  color = SPHERE_BACKGROUND_DEFAULTS.color,
  accentColor = SPHERE_BACKGROUND_DEFAULTS.accentColor,
  speed = SPHERE_BACKGROUND_DEFAULTS.speed,
  interactive = SPHERE_BACKGROUND_DEFAULTS.interactive,
  points = SPHERE_BACKGROUND_DEFAULTS.points,
  radius = SPHERE_BACKGROUND_DEFAULTS.radius,
  dotSize = SPHERE_BACKGROUND_DEFAULTS.dotSize,
  tilt = SPHERE_BACKGROUND_DEFAULTS.tilt,
  perspective = SPHERE_BACKGROUND_DEFAULTS.perspective,
  opacity = SPHERE_BACKGROUND_DEFAULTS.opacity,
  backOpacity = SPHERE_BACKGROUND_DEFAULTS.backOpacity,
  bandWidth = SPHERE_BACKGROUND_DEFAULTS.bandWidth,
  glow = SPHERE_BACKGROUND_DEFAULTS.glow,
  originX = SPHERE_BACKGROUND_DEFAULTS.originX,
  originY = SPHERE_BACKGROUND_DEFAULTS.originY,
  follow = SPHERE_BACKGROUND_DEFAULTS.follow,
}: SphereBackgroundProps) {
  return (
    <CanvasLayer
      slot="sphere-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ interactive, points, radius, dotSize, tilt, perspective, opacity, backOpacity, bandWidth, glow, originX, originY, follow }}
      scene={sphereScene}
    />
  );
}
