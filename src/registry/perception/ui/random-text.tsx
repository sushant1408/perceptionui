"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, SplitText, textEasing, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface RandomTextOwnProps {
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
  /** Milliseconds each letter takes. @defaultValue 500 */
  duration?: number;
  /** Milliseconds the arrivals spread over. @defaultValue 800 */
  spread?: number;
  /** Pixels of blur at the start. @defaultValue 4 */
  blur?: number;
  /**
   * A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. `textEasing` from
   * `text-motion` has the named curves.
   * @defaultValue textEasing.out
   */
  easing?: string;
  /** The text. */
  children: string;
}

export const RANDOM_TEXT_DEFAULTS = { duration: 500, spread: 800, blur: 4, easing: textEasing.out } as const;

type RandomTextProps = RandomTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text whose letters arrive in a scattered order. Under reduced motion it fades in. */
export function RandomText({
  duration = RANDOM_TEXT_DEFAULTS.duration,
  spread = RANDOM_TEXT_DEFAULTS.spread,
  blur = RANDOM_TEXT_DEFAULTS.blur,
  easing = RANDOM_TEXT_DEFAULTS.easing,
  children,
  ...props
}: RandomTextProps) {
  return (
    <TextEntrance
      slot="random-text"
      text={children}
      spoken={children}
      // Split letters can't kern, so the text doesn't either: nothing jumps as it splits and joins again.
      copyClassName="inline-block [font-kerning:none]"
      settings={{ duration, spread, blur, easing }}
      play={(copy) => {
        const split = SplitText.create(copy, { type: "words,chars", aria: "none" });
        return gsap
          .from(split.chars, { opacity: 0, filter: `blur(${blur}px)`, duration: duration / 1000, ease: toEase(easing), stagger: { amount: spread / 1000, from: "random" } })
          .eventCallback("onComplete", () => split.revert());
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
