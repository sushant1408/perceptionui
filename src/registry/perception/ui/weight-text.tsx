"use client";

import type { ComponentProps, ElementType } from "react";
import { bounceEase } from "@/registry/perception/lib/text-motion";
import { letterMovers, PointerLetters } from "@/registry/perception/lib/text-pointer";
import { cn } from "@/registry/perception/lib/utils";

export interface WeightTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /** Pixels from the pointer that letters still feel it. @defaultValue 140 */
  reach?: number;
  /** The weight of the letter right under the pointer. @defaultValue 100 */
  nearWeight?: number;
  /**
   * The weight of letters out of reach. Without it, the text is `font-semibold` (600), and a weight
   * class on WeightText, like `font-black`, replaces that.
   */
  restWeight?: number;
  /** Milliseconds a letter takes to reach its new weight. @defaultValue 250 */
  duration?: number;
  /** How far a letter overshoots, from 0 (none) to 1. @defaultValue 0 */
  bounce?: number;
  /** The text. */
  children: string;
}

export const WEIGHT_TEXT_DEFAULTS = { reach: 140, nearWeight: 100, duration: 250, bounce: 0 } as const;

type WeightTextProps = WeightTextOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * Text whose letters thin out near the mouse. It needs a variable font with a weight axis. Touch
 * does nothing, and it's off under reduced motion. Screen readers hear the text once.
 */
export function WeightText({
  reach = WEIGHT_TEXT_DEFAULTS.reach,
  nearWeight = WEIGHT_TEXT_DEFAULTS.nearWeight,
  restWeight,
  duration = WEIGHT_TEXT_DEFAULTS.duration,
  bounce = WEIGHT_TEXT_DEFAULTS.bounce,
  className,
  style,
  ...props
}: WeightTextProps) {
  return (
    <PointerLetters
      slot="weight-text"
      settings={{ reach, nearWeight, restWeight, duration, bounce }}
      className={cn(restWeight === undefined && "font-semibold", className)}
      style={restWeight !== undefined ? { fontWeight: restWeight, ...style } : style}
      setup={(letters) => {
        // Read once, where the text's classes already apply, so letters still settling keep going
        // when the pointer comes straight back.
        const rest = restWeight ?? (Number.parseFloat(getComputedStyle(letters[0] ?? document.body).fontWeight) || 400);
        // Back at rest, a letter lets go of its width too, so a resize or a late font lays it out fresh.
        const to = letterMovers(letters, ["fontWeight"], [rest], { duration: duration / 1000, ease: bounceEase(bounce) }, "fontWeight,width,textAlign");
        return {
          move: (pointer, centers) => {
            // A letter at rest holds its width, to the fraction, before its weight changes, so a
            // thinner letter doesn't pull the line in. One still settling keeps the width it has.
            for (const letter of letters) {
              if (letter.style.width) continue;
              letter.style.width = `${letter.getBoundingClientRect().width}px`;
              letter.style.textAlign = "center";
            }
            to.forEach((letter, i) => {
              const t = Math.max(0, 1 - Math.hypot(centers[i].x - pointer.x, centers[i].y - pointer.y) / reach);
              letter([Math.round(rest + (nearWeight - rest) * t * t * (3 - 2 * t))]);
            });
          },
          leave: () => to.forEach((letter) => letter([rest])),
        };
      }}
      {...props}
    />
  );
}
