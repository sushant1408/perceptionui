"use client";

import type { ComponentProps } from "react";
import { WORD_SWAP_COMMON, WordSwapper, type WordSwapCommonProps } from "@/registry/perception/lib/word-swapping";

export interface BlurSwapOwnProps extends WordSwapCommonProps {
  /** Pixels of blur at the start and end. @defaultValue 8 */
  blur?: number;
}

export const BLUR_SWAP_DEFAULTS = { ...WORD_SWAP_COMMON, blur: 8 } as const;

type BlurSwapProps = BlurSwapOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * A word in a sentence that blurs out as the next one sharpens in. It stops while hovered,
 * off-screen or `paused`, and holds the first word under reduced motion.
 */
export function BlurSwap({ blur = BLUR_SWAP_DEFAULTS.blur, ...props }: BlurSwapProps) {
  return (
    <WordSwapper
      slot="blur-swap"
      look={{
        from: { filter: `blur(${blur}px)`, scale: 1.06, opacity: 0 },
        rest: { filter: "blur(0px)", scale: 1, opacity: 1 },
        to: { filter: `blur(${blur}px)`, scale: 0.94, opacity: 0 },
      }}
      {...props}
    />
  );
}
