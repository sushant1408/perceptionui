"use client";

import type { ComponentProps } from "react";
import { gsap, SplitText, toEase } from "@/registry/perception/lib/text-motion";
import { WordSwapper, type WordSwapBaseProps } from "@/registry/perception/lib/word-swapping";

export interface CascadeSwapOwnProps extends WordSwapBaseProps {
  /** Milliseconds each letter takes to roll, from 50 to 1500. @defaultValue 600 */
  duration?: number;
  /** Milliseconds between one letter and the next, from 0 to 120. @defaultValue 30 */
  stagger?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "power3.inOut" */
  easing?: string;
}

export const CASCADE_SWAP_DEFAULTS = { interval: 2400, duration: 600, stagger: 30, easing: "power3.inOut" } as const;

type CascadeSwapProps = CascadeSwapOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * A word in a sentence whose letters roll up and away as the next word's roll in, one by one. It
 * stops while hovered, off-screen or `paused`, and holds the first word under reduced motion.
 */
export function CascadeSwap({
  interval = CASCADE_SWAP_DEFAULTS.interval,
  duration = CASCADE_SWAP_DEFAULTS.duration,
  stagger = CASCADE_SWAP_DEFAULTS.stagger,
  easing = CASCADE_SWAP_DEFAULTS.easing,
  ...props
}: CascadeSwapProps) {
  return (
    <WordSwapper
      slot="cascade-swap"
      interval={interval}
      // Split letters can't kern, so the words don't either: nothing jumps as they split.
      copyClassName="[font-kerning:none]"
      play={(leaving, arriving) => {
        const out = SplitText.create(leaving, { type: "chars", mask: "chars", aria: "none" });
        const into = SplitText.create(arriving, { type: "chars", mask: "chars", aria: "none" });
        const at = { duration: duration / 1000, stagger: stagger / 1000, ease: toEase(easing) };
        return gsap
          .timeline({
            onComplete: () => {
              gsap.set(leaving, { autoAlpha: 0 });
              out.revert();
              into.revert();
            },
          })
          .to(out.chars, { yPercent: -100, ...at }, 0)
          .from(into.chars, { yPercent: 100, ...at }, 0);
      }}
      {...props}
    />
  );
}
