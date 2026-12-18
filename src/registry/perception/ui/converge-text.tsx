"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, SplitText, textEasing, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface ConvergeTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /**
   * When it plays. `"view"` waits until half of it is on screen, then plays once; `"mount"` plays
   * as soon as the page paints. Change the React `key` to play it again.
   * @remarks `"view" | "mount"`
   * @defaultValue "view"
   */
  trigger?: Trigger;
  /** Milliseconds before it starts. @defaultValue 0 */
  delay?: number;
  /** Milliseconds the letters take. @defaultValue 900 */
  duration?: number;
  /** How far apart letters start, in em. @defaultValue 0.35 */
  spread?: number;
  /**
   * A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. `textEasing` from
   * `text-motion` has the named curves.
   * @defaultValue textEasing.outExpo
   */
  easing?: string;
  /** The text. */
  children: string;
}

export const CONVERGE_TEXT_DEFAULTS = { duration: 900, spread: 0.35, easing: textEasing.outExpo } as const;

type ConvergeTextProps = ConvergeTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text whose spread-out letters close in on the center. Under reduced motion it fades in. */
export function ConvergeText({
  duration = CONVERGE_TEXT_DEFAULTS.duration,
  spread = CONVERGE_TEXT_DEFAULTS.spread,
  easing = CONVERGE_TEXT_DEFAULTS.easing,
  children,
  ...props
}: ConvergeTextProps) {
  return (
    <TextEntrance
      slot="converge-text"
      text={children}
      spoken={children}
      // Split letters can't kern, so the text doesn't either: nothing jumps as it splits and joins again.
      copyClassName="inline-block [font-kerning:none]"
      settings={{ duration, spread, easing }}
      play={(copy) => {
        const split = SplitText.create(copy, { type: "words,chars", aria: "none" });
        const em = parseFloat(getComputedStyle(copy).fontSize) || 16;
        const center = (split.chars.length - 1) / 2;
        return gsap
          .from(split.chars, { opacity: 0, x: (i: number) => (i - center) * spread * em, duration: duration / 1000, ease: toEase(easing) })
          .eventCallback("onComplete", () => split.revert());
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
