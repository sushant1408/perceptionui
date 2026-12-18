"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { alphaAt, ctx2d, playRaster, RasterLayers } from "@/registry/perception/lib/text-raster";
import { type Trigger } from "@/registry/perception/lib/text-motion";

export interface HalftoneTextOwnProps {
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
  /** Milliseconds the dots take to swell, from 50 to 4000. @defaultValue 1600 */
  duration?: number;
  /** Pixels from one dot to the next, from 3 to 14. @defaultValue 5 */
  dotSpacing?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "power2.inOut" */
  easing?: string;
  /** The text. */
  children: string;
}

export const HALFTONE_TEXT_DEFAULTS = { duration: 1600, dotSpacing: 5, easing: "power2.inOut" } as const;

type HalftoneTextProps = HalftoneTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text that prints in as dots swell from left to right into solid letters. Under reduced motion it fades in. */
export function HalftoneText({ duration = HALFTONE_TEXT_DEFAULTS.duration, dotSpacing = HALFTONE_TEXT_DEFAULTS.dotSpacing, easing = HALFTONE_TEXT_DEFAULTS.easing, children, ...props }: HalftoneTextProps) {
  return (
    <TextEntrance
      slot="halftone-text"
      text={children}
      spoken={children}
      copyClassName="relative block"
      settings={{ duration, dotSpacing, easing }}
      play={(copy) => {
        return playRaster(copy, {
          duration,
          easing,
          handoff: 0.3,
          draw: (raster) => {
            const ctx = ctx2d(raster);
            const covered = alphaAt(raster);
            const c = dotSpacing;
            // One dot per cell, sized by how much of the cell the letters cover.
            const cells: { x: number; y: number; cover: number }[] = [];
            for (let y = 0; y < raster.height; y += c)
              for (let x = 0; x < raster.width; x += c) {
                let sum = 0;
                for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) sum += covered(x + (i + 0.5) * (c / 3), y + (j + 0.5) * (c / 3));
                if (sum > 0.2) cells.push({ x: x + c / 2, y: y + c / 2, cover: sum / 9 });
              }
            return (p) => {
              ctx.clearRect(0, 0, raster.width, raster.height);
              ctx.fillStyle = raster.color;
              ctx.beginPath();
              for (const q of cells) {
                const t = Math.min(1, Math.max(0, p * 1.6 - (q.x / raster.width) * 0.6));
                const radius = c * 0.75 * Math.sqrt(q.cover) * t;
                if (radius <= 0.05) continue;
                ctx.moveTo(q.x + radius, q.y);
                ctx.arc(q.x, q.y, radius, 0, Math.PI * 2);
              }
              ctx.fill();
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
