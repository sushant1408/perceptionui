"use client";

import type { ComponentProps } from "react";
import { gsap, SplitText } from "@/registry/perception/lib/text-motion";
import { WordSwapper, type WordSwapBaseProps } from "@/registry/perception/lib/word-swapping";

export interface FlapSwapOwnProps extends WordSwapBaseProps {
  /** Milliseconds each letter takes to flip over, from 50 to 1500. @defaultValue 360 */
  duration?: number;
  /** Milliseconds between one letter and the next, from 0 to 120. @defaultValue 40 */
  stagger?: number;
}

export const FLAP_SWAP_DEFAULTS = { interval: 2400, duration: 360, stagger: 40 } as const;

type FlapSwapProps = FlapSwapOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * A word in a sentence whose letters flip over one by one to the next word, like a departures board.
 * It stops while hovered, off-screen or `paused`, and holds the first word under reduced motion.
 */
export function FlapSwap({ interval = FLAP_SWAP_DEFAULTS.interval, duration = FLAP_SWAP_DEFAULTS.duration, stagger = FLAP_SWAP_DEFAULTS.stagger, ...props }: FlapSwapProps) {
  return (
    <WordSwapper
      slot="flap-swap"
      interval={interval}
      // Split letters can't kern, so the words don't either: nothing jumps as they split.
      copyClassName="[font-kerning:none]"
      play={(leaving, arriving) => {
        const half = duration / 2000;
        gsap.set([leaving, arriving], { perspective: 500 });
        const out = SplitText.create(leaving, { type: "chars", aria: "none" });
        const into = SplitText.create(arriving, { type: "chars", aria: "none" });
        // Each letter's top half falls away, then the next letter's swings down into place.
        return gsap
          .timeline({
            onComplete: () => {
              gsap.set(leaving, { autoAlpha: 0 });
              out.revert();
              into.revert();
              gsap.set(arriving, { clearProps: "perspective" });
            },
          })
          .to(out.chars, { rotationX: 90, autoAlpha: 0, duration: half, stagger: stagger / 1000, ease: "power2.in" }, 0)
          .from(into.chars, { rotationX: -90, autoAlpha: 0, duration: half, stagger: stagger / 1000, ease: "power2.out" }, half);
      }}
      {...props}
    />
  );
}
