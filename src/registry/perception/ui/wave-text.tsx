"use client";

import type { ComponentProps, ElementType } from "react";
import { TextLooping } from "@/registry/perception/lib/text-looping";
import { gsap, SplitText } from "@/registry/perception/lib/text-motion";

export interface WaveTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /** Stops the loop. Wire it to a pause control when the loop sits beside text people read. @defaultValue false */
  paused?: boolean;
  /** Pixels each letter travels, top to bottom. @defaultValue 6 */
  amplitude?: number;
  /** Milliseconds for one letter to rise or fall. @defaultValue 1400 */
  period?: number;
  /** Milliseconds between one letter and the next. @defaultValue 60 */
  phase?: number;
  /** The text. */
  children: string;
}

export const WAVE_TEXT_DEFAULTS = { amplitude: 6, period: 1400, phase: 60 } as const;

type WaveTextProps = WaveTextOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * Text whose letters bob in a wave that travels along the line. It stops while hovered, off-screen
 * or `paused`, and holds still under reduced motion.
 */
export function WaveText({
  amplitude = WAVE_TEXT_DEFAULTS.amplitude,
  period = WAVE_TEXT_DEFAULTS.period,
  phase = WAVE_TEXT_DEFAULTS.phase,
  children,
  ...props
}: WaveTextProps) {
  return (
    <TextLooping
      slot="wave-text"
      text={children}
      spoken={children}
      // Split letters can't kern, so the text doesn't either: nothing jumps as it splits.
      copyClassName="inline-block [font-kerning:none]"
      settings={{ amplitude, period, phase }}
      build={(copy) => {
        const { chars } = SplitText.create(copy, { type: "words,chars", aria: "none" });
        const tl = gsap.timeline();
        chars.forEach((char, i) =>
          tl.fromTo(char, { y: amplitude / 2 }, { y: -amplitude / 2, duration: period / 1000, ease: "sine.inOut", repeat: -1, yoyo: true }, (i * phase) / 1000),
        );
        // Start with every letter already moving.
        return tl.time((chars.length * phase + period * 2) / 1000);
      }}
      {...props}
    >
      {children}
    </TextLooping>
  );
}
