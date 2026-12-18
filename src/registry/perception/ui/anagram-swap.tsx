"use client";

import { Flip } from "gsap/Flip";
import type { ComponentProps } from "react";
import { gsap, SplitText, toEase } from "@/registry/perception/lib/text-motion";
import { WordSwapper, type WordSwapBaseProps } from "@/registry/perception/lib/word-swapping";

gsap.registerPlugin(Flip);

export interface AnagramSwapOwnProps extends WordSwapBaseProps {
  /** Milliseconds a swap takes, from 50 to 2000. @defaultValue 900 */
  duration?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "power3.inOut" */
  easing?: string;
}

export const ANAGRAM_SWAP_DEFAULTS = { interval: 2400, duration: 900, easing: "power3.inOut" } as const;

type AnagramSwapProps = AnagramSwapOwnProps & Omit<ComponentProps<"span">, "children">;

/** Splits a word into letters, each tagged with its letter and how many of that letter came before it. */
function letters(word: HTMLElement) {
  const split = SplitText.create(word, { type: "chars", aria: "none" });
  const seen: Record<string, number> = {};
  for (const char of split.chars as HTMLElement[]) {
    const letter = (char.textContent ?? "").toLowerCase();
    seen[letter] = (seen[letter] ?? -1) + 1;
    char.dataset.flipId = `${letter}${seen[letter]}`;
  }
  return split;
}

/**
 * A word in a sentence that turns into the next: the letters both words share glide to their new
 * places, and the rest leave and arrive. It stops while hovered, off-screen or `paused`, and holds
 * the first word under reduced motion.
 */
export function AnagramSwap({ interval = ANAGRAM_SWAP_DEFAULTS.interval, duration = ANAGRAM_SWAP_DEFAULTS.duration, easing = ANAGRAM_SWAP_DEFAULTS.easing, ...props }: AnagramSwapProps) {
  return (
    <WordSwapper
      slot="anagram-swap"
      interval={interval}
      // Split letters can't kern, so the words don't either: nothing jumps as they split.
      copyClassName="[font-kerning:none]"
      play={(leaving, arriving) => {
        const d = duration / 1000;
        const out = letters(leaving);
        const into = letters(arriving);
        const outgoing = out.chars as HTMLElement[];
        const incoming = into.chars as HTMLElement[];
        const kept = new Set(incoming.map((char) => char.dataset.flipId));
        const shared = new Set(outgoing.filter((char) => kept.has(char.dataset.flipId)).map((char) => char.dataset.flipId));
        const state = Flip.getState(outgoing);
        // A shared letter's arriving twin takes its place, so the leaving one hides at once.
        gsap.set(
          outgoing.filter((char) => shared.has(char.dataset.flipId)),
          { opacity: 0 },
        );
        // The leaving letters clear out first, so the shared ones glide through empty space.
        return gsap
          .timeline({
            onComplete: () => {
              gsap.set(leaving, { autoAlpha: 0 });
              out.revert();
              into.revert();
            },
          })
          .add(
            Flip.from(state, {
              targets: incoming.filter((char) => shared.has(char.dataset.flipId)),
              duration: d * 0.8,
              delay: d * 0.2,
              ease: toEase(easing),
              stagger: d * 0.025,
            }),
            0,
          )
          .to(
            outgoing.filter((char) => !shared.has(char.dataset.flipId)),
            { autoAlpha: 0, y: "-0.3em", filter: "blur(4px)", duration: d * 0.25, ease: "power2.in" },
            0,
          )
          .fromTo(
            incoming.filter((char) => !shared.has(char.dataset.flipId)),
            { autoAlpha: 0, y: "0.3em", filter: "blur(4px)" },
            { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: d * 0.5, delay: d * 0.55, stagger: d * 0.03, ease: "power3.out" },
            0,
          );
      }}
      {...props}
    />
  );
}
