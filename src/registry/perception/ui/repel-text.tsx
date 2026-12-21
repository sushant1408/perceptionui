"use client";

import type { ComponentProps, ElementType } from "react";
import { bounceEase } from "@/registry/perception/lib/text-motion";
import { letterMovers, PointerLetters } from "@/registry/perception/lib/text-pointer";

export interface RepelTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /** Pixels from the pointer that letters still feel it. @defaultValue 110 */
  reach?: number;
  /** Pixels the nearest letter is pushed. @defaultValue 18 */
  push?: number;
  /** Milliseconds a letter takes to reach where the pointer sends it. @defaultValue 450 */
  duration?: number;
  /** How far a letter overshoots, from 0 (none) to 1. @defaultValue 0.4 */
  bounce?: number;
  /** The text. */
  children: string;
}

export const REPEL_TEXT_DEFAULTS = { reach: 110, push: 18, duration: 450, bounce: 0.4 } as const;

type RepelTextProps = RepelTextOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * Text whose letters get pushed aside by the mouse and spring back when it moves on. Touch does
 * nothing, and it's off under reduced motion. Screen readers hear the text once.
 */
export function RepelText({
  reach = REPEL_TEXT_DEFAULTS.reach,
  push = REPEL_TEXT_DEFAULTS.push,
  duration = REPEL_TEXT_DEFAULTS.duration,
  bounce = REPEL_TEXT_DEFAULTS.bounce,
  ...props
}: RepelTextProps) {
  return (
    <PointerLetters
      slot="repel-text"
      settings={{ reach, push, duration, bounce }}
      setup={(letters) => {
        const to = letterMovers(letters, ["x", "y"], [0, 0], { duration: duration / 1000, ease: bounceEase(bounce) }, "transform");
        return {
          move: (pointer, centers) =>
            to.forEach((letter, i) => {
              const dx = centers[i].x - pointer.x;
              const dy = centers[i].y - pointer.y;
              const distance = Math.hypot(dx, dy);
              const t = Math.max(0, 1 - distance / reach);
              if (t === 0 || distance === 0) return letter([0, 0]);
              const shift = push * t * t;
              letter([(dx / distance) * shift, (dy / distance) * shift]);
            }),
          leave: () => to.forEach((letter) => letter([0, 0])),
        };
      }}
      {...props}
    />
  );
}
