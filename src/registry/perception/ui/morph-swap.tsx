"use client";

import { useId, type ComponentProps } from "react";
import { gsap } from "@/registry/perception/lib/text-motion";
import { WordSwapper, type WordSwapBaseProps } from "@/registry/perception/lib/word-swapping";

export interface MorphSwapOwnProps extends WordSwapBaseProps {
  /** Milliseconds a swap takes, from 50 to 2000. @defaultValue 900 */
  duration?: number;
  /** Pixels of blur at the middle of the melt, from 2 to 16. @defaultValue 8 */
  blur?: number;
}

export const MORPH_SWAP_DEFAULTS = { interval: 2400, duration: 900, blur: 8 } as const;

type MorphSwapProps = MorphSwapOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * A word in a sentence that melts into the next. It stops while hovered, off-screen or `paused`, and
 * holds the first word under reduced motion.
 */
export function MorphSwap({ interval = MORPH_SWAP_DEFAULTS.interval, duration = MORPH_SWAP_DEFAULTS.duration, blur = MORPH_SWAP_DEFAULTS.blur, ...props }: MorphSwapProps) {
  // Each copy gets its own filter, so two on one page never share one.
  const id = `fx${useId().replace(/[^a-z0-9]/gi, "")}`;
  return (
    <>
      {/* Sharpens the blurred words' edges, so two blurs touching read as one shape melting. */}
      <svg aria-hidden="true" className="absolute size-0">
        <filter id={id}>
          <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 255 -140" />
        </filter>
      </svg>
      <WordSwapper
        slot="morph-swap"
        interval={interval}
        copyClassName="[font-kerning:none]"
        play={(leaving, arriving) => {
          const copy = arriving.parentElement!;
          const melt = `blur(${blur}px)`;
          const at = { duration: duration / 1000, ease: "power1.inOut" };
          // On only while it swaps: at rest the filter would make the text's edges jagged.
          gsap.set(copy, { filter: `url(#${id})` });
          return gsap
            .timeline({
              onComplete: () => {
                gsap.set(copy, { clearProps: "filter" });
                gsap.set(arriving, { clearProps: "opacity,filter" });
              },
            })
            .fromTo(leaving, { opacity: 1, filter: "blur(0px)" }, { opacity: 0, filter: melt, ...at }, 0)
            .fromTo(arriving, { opacity: 0, filter: melt }, { opacity: 1, filter: "blur(0px)", ...at }, 0);
        }}
        {...props}
      />
    </>
  );
}
