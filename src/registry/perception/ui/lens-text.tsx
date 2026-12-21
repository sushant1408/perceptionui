"use client";

import type { ComponentProps, ElementType } from "react";
import { letterMovers, PointerLetters } from "@/registry/perception/lib/text-pointer";

export interface LensTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /** How much the letter under the pointer grows, from 1.05 to 2.2. @defaultValue 1.45 */
  scale?: number;
  /** Pixels from the pointer that letters still swell, from 20 to 240. @defaultValue 90 */
  reach?: number;
  /** Pixels the letter under the pointer rises, from 0 to 20. @defaultValue 6 */
  lift?: number;
  /** The text. */
  children: string;
}

export const LENS_TEXT_DEFAULTS = { scale: 1.45, reach: 90, lift: 6 } as const;

type LensTextProps = LensTextOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * Text whose letters swell near the pointer, like a magnifier passing over it. It answers a mouse or
 * a pen; on touch and under reduced motion it's plain text.
 */
export function LensText({ scale = LENS_TEXT_DEFAULTS.scale, reach = LENS_TEXT_DEFAULTS.reach, lift = LENS_TEXT_DEFAULTS.lift, ...props }: LensTextProps) {
  return (
    <PointerLetters
      slot="lens-text"
      settings={{ scale, reach, lift }}
      setup={(letters) => {
        // Letters grow from just above the baseline, so they rise rather than spread both ways.
        for (const letter of letters) letter.classList.add("origin-[50%_90%]");
        // quickTo can't drive the `scale` shorthand, so each axis gets its own.
        const to = letterMovers(letters, ["scaleX", "scaleY", "y"], [1, 1, 0], { duration: 0.35, ease: "power3" }, "transform");
        return {
          move: (pointer, centers) =>
            to.forEach((letter, i) => {
              const distance = Math.hypot(centers[i].x - pointer.x, centers[i].y - pointer.y);
              // Past three reaches the swell is too small to see, so the letter rests exactly.
              const swell = distance > reach * 3 ? 0 : Math.exp(-((distance / reach) ** 2));
              const grow = 1 + (scale - 1) * swell;
              letter([grow, grow, -lift * swell]);
            }),
          leave: () => to.forEach((letter) => letter([1, 1, 0])),
        };
      }}
      {...props}
    />
  );
}
