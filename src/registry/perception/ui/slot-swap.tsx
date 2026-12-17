"use client";

import type { ComponentProps } from "react";
import { WORD_SWAP_COMMON, WordSwapper, type Look, type WordSwapCommonProps } from "@/registry/perception/lib/word-swapping";

export type SlotSwapOwnProps = WordSwapCommonProps;

export const SLOT_SWAP_DEFAULTS = WORD_SWAP_COMMON;

const look: Look = { from: { yPercent: 100, opacity: 0 }, rest: { yPercent: 0, opacity: 1 }, to: { yPercent: -100, opacity: 0 } };

type SlotSwapProps = SlotSwapOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * A word in a sentence that rolls up to the next one, like a slot machine. It stops while hovered,
 * off-screen or `paused`, and holds the first word under reduced motion.
 */
export function SlotSwap(props: SlotSwapProps) {
  return <WordSwapper slot="slot-swap" look={look} {...props} />;
}
