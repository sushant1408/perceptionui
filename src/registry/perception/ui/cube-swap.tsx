"use client";

import type { ComponentProps } from "react";
import { cn } from "@/registry/perception/lib/utils";
import { WORD_SWAP_COMMON, WordSwapper, type Look, type WordSwapCommonProps } from "@/registry/perception/lib/word-swapping";

export interface CubeSwapOwnProps extends WordSwapCommonProps {
  /** Pixels of 3D perspective. @defaultValue 600 */
  perspective?: number;
}

export const CUBE_SWAP_DEFAULTS = { ...WORD_SWAP_COMMON, perspective: 600 } as const;

const look: Look = { from: { rotationX: -90, opacity: 0 }, rest: { rotationX: 0, opacity: 1 }, to: { rotationX: 90, opacity: 0 } };

type CubeSwapProps = CubeSwapOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * A word in a sentence that turns over to the next one, like the face of a cube. It stops while
 * hovered, off-screen or `paused`, and holds the first word under reduced motion.
 */
export function CubeSwap({ perspective = CUBE_SWAP_DEFAULTS.perspective, className, ...props }: CubeSwapProps) {
  return (
    <WordSwapper
      slot="cube-swap"
      look={look}
      className={cn("overflow-visible", className)}
      copyStyle={{ perspective: `${perspective}px` }}
      wordClassName="[transform-origin:50%_50%_-0.5em] backface-hidden"
      {...props}
    />
  );
}
