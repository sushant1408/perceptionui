"use client";

import type { ComponentProps, ElementType } from "react";
import { TextLooping } from "@/registry/perception/lib/text-looping";
import { gsap, SplitText } from "@/registry/perception/lib/text-motion";

export interface DriftTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /** Stops the loop. Wire it to a pause control when the loop sits beside text people read. @defaultValue false */
  paused?: boolean;
  /** Pixels each letter can drift from its place, from 0.5 to 8. @defaultValue 2 */
  amplitude?: number;
  /** Degrees each letter can turn, from 0 to 12. @defaultValue 3 */
  turn?: number;
  /** Milliseconds a letter takes to drift one way, from 800 to 8000. Each letter varies it a little. @defaultValue 2600 */
  period?: number;
  /** The text. */
  children: string;
}

export const DRIFT_TEXT_DEFAULTS = { amplitude: 2, turn: 3, period: 2600 } as const;

type DriftTextProps = DriftTextOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * Text whose letters each float on their own slow current. It stops while hovered, off-screen or
 * `paused`, and shows plain text under reduced motion.
 */
export function DriftText({ amplitude = DRIFT_TEXT_DEFAULTS.amplitude, turn = DRIFT_TEXT_DEFAULTS.turn, period = DRIFT_TEXT_DEFAULTS.period, children, ...props }: DriftTextProps) {
  return (
    <TextLooping
      slot="drift-text"
      text={children}
      spoken={children}
      // Split letters can't kern, so the text doesn't either: nothing jumps as it splits.
      copyClassName="inline-block [font-kerning:none]"
      settings={{ amplitude, turn, period }}
      build={(copy) => {
        const { chars } = SplitText.create(copy, { type: "words,chars", aria: "none" });
        // Each letter's pace is set once; its spot and angle are redrawn on every repeat.
        return gsap.timeline().add(
          gsap.to(chars, {
            x: () => gsap.utils.random(-amplitude, amplitude),
            y: () => gsap.utils.random(-amplitude, amplitude),
            rotation: () => gsap.utils.random(-turn, turn),
            duration: () => (gsap.utils.random(0.7, 1.3) * period) / 1000,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            repeatRefresh: true,
          }),
        );
      }}
      {...props}
    >
      {children}
    </TextLooping>
  );
}
