"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { playRaster, RasterLayers } from "@/registry/perception/lib/text-raster";
import { type Trigger } from "@/registry/perception/lib/text-motion";

export interface MosaicTextOwnProps {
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
  /** Milliseconds it takes to resolve, from 50 to 3000. @defaultValue 1200 */
  duration?: number;
  /** Pixels across the coarsest block, from 4 to 48. @defaultValue 18 */
  pixelSize?: number;
  /** How many sizes it steps through on the way to sharp, from 2 to 16. @defaultValue 7 */
  steps?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "power2.out" */
  easing?: string;
  /** The text. */
  children: string;
}

export const MOSAIC_TEXT_DEFAULTS = { duration: 1200, pixelSize: 18, steps: 7, easing: "power2.out" } as const;

type MosaicTextProps = MosaicTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text that resolves out of coarse pixels, step by step. Under reduced motion it fades in. */
export function MosaicText({ duration = MOSAIC_TEXT_DEFAULTS.duration, pixelSize = MOSAIC_TEXT_DEFAULTS.pixelSize, steps = MOSAIC_TEXT_DEFAULTS.steps, easing = MOSAIC_TEXT_DEFAULTS.easing, children, ...props }: MosaicTextProps) {
  return (
    <TextEntrance
      slot="mosaic-text"
      text={children}
      spoken={children}
      copyClassName="relative block"
      settings={{ duration, pixelSize, steps, easing }}
      play={(copy) => {
        return playRaster(copy, {
          duration,
          easing,
          handoff: 0,
          draw: (raster) => {
            const ctx = raster.canvas.getContext("2d")!;
            const small = document.createElement("canvas");
            const sctx = small.getContext("2d")!;
            return (p) => {
              const k = Math.min(1, Math.floor(p * steps) / (steps - 1));
              const block = Math.max(1, pixelSize * (1 - k)) * raster.dpr;
              ctx.clearRect(0, 0, raster.canvas.width, raster.canvas.height);
              ctx.globalAlpha = Math.min(1, p * 4);
              // Once a block is one device pixel, the real text takes over: it's sharper than any canvas.
              raster.text.style.opacity = block <= raster.dpr ? "1" : "0";
              if (block <= raster.dpr) return;
              small.width = Math.max(1, Math.ceil(raster.mask.width / block));
              small.height = Math.max(1, Math.ceil(raster.mask.height / block));
              sctx.drawImage(raster.mask, 0, 0, small.width, small.height);
              ctx.imageSmoothingEnabled = false;
              ctx.drawImage(small, 0, 0, small.width * block, small.height * block);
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
