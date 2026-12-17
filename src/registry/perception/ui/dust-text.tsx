"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { alphaAt, ctx2d, playRaster, RasterLayers } from "@/registry/perception/lib/text-raster";
import { gsap, type Trigger } from "@/registry/perception/lib/text-motion";

export interface DustTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /**
   * When it plays. `"view"` waits until half of it is on screen, then plays once; `"mount"` plays
   * as soon as the page paints. Change the React `key` to play it again.
   * @remarks `"view" | "mount"`
   * @defaultValue "view"
   */
  trigger?: Trigger;
  /** Milliseconds before it starts. @defaultValue 0 */
  delay?: number;
  /** Milliseconds the particles take to settle, from 50 to 4000. @defaultValue 1800 */
  duration?: number;
  /**
   * Pixels between particles, from 1 to 6. Smaller is finer and heavier to draw.
   * @defaultValue 2
   */
  spacing?: number;
  /** Pixels particles start away from their place, from 10 to 200. @defaultValue 60 */
  scatter?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "power3.out" */
  easing?: string;
  /** The text. */
  children: string;
}

export const DUST_TEXT_DEFAULTS = { duration: 1800, spacing: 2, scatter: 60, easing: "power3.out" } as const;

type DustTextProps = DustTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text that gathers out of fine particles drifting into the letters. Under reduced motion it fades in. */
export function DustText({ duration = DUST_TEXT_DEFAULTS.duration, spacing = DUST_TEXT_DEFAULTS.spacing, scatter = DUST_TEXT_DEFAULTS.scatter, easing = DUST_TEXT_DEFAULTS.easing, children, ...props }: DustTextProps) {
  return (
    <TextEntrance
      slot="dust-text"
      text={children}
      spoken={children}
      copyClassName="relative block"
      settings={{ duration, spacing, scatter, easing }}
      play={(copy) => {
        return playRaster(copy, {
          duration,
          easing,
          handoff: 0.3,
          draw: (raster) => {
            const ctx = ctx2d(raster);
            const covered = alphaAt(raster);
            const particles: { tx: number; ty: number; sx: number; sy: number; delay: number }[] = [];
            for (let y = 0; y < raster.height; y += spacing)
              for (let x = 0; x < raster.width; x += spacing)
                if (covered(x, y) > 0.5)
                  particles.push({
                    tx: x,
                    ty: y,
                    sx: x + gsap.utils.random(-scatter, scatter),
                    sy: y + gsap.utils.random(-scatter * 0.6, scatter * 0.6),
                    delay: gsap.utils.random(0, 0.35) + (x / raster.width) * 0.15,
                  });
            const size = Math.max(1, spacing * 0.9);
            return (p) => {
              ctx.clearRect(0, 0, raster.width, raster.height);
              ctx.fillStyle = raster.color;
              for (const q of particles) {
                const t = Math.min(1, Math.max(0, (p - q.delay) / 0.5));
                const e = 1 - (1 - t) ** 3;
                ctx.globalAlpha = t;
                ctx.fillRect(q.sx + (q.tx - q.sx) * e, q.sy + (q.ty - q.sy) * e, size, size);
              }
              ctx.globalAlpha = 1;
            };
          },
        });
      }}
      {...props}
    >
      <RasterLayers>{children}</RasterLayers>
    </TextEntrance>
  );
}
