"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, SplitText, textEasing, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface RiseTextOwnProps {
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
  /** Milliseconds each letter takes. @defaultValue 600 */
  duration?: number;
  /** Milliseconds between one letter and the next. @defaultValue 18 */
  stagger?: number;
  /** Pixels each letter rises. @defaultValue 12 */
  distance?: number;
  /**
   * A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. `textEasing` from
   * `text-motion` has the named curves.
   * @defaultValue textEasing.out
   */
  easing?: string;
  /** The text. */
  children: string;
}

export const RISE_TEXT_DEFAULTS = { duration: 600, stagger: 18, distance: 12, easing: textEasing.out };

type RiseTextProps = RiseTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text whose letters rise into place, one after another. Under reduced motion it fades in. */
export function RiseText({
  duration = RISE_TEXT_DEFAULTS.duration,
  stagger = RISE_TEXT_DEFAULTS.stagger,
  distance = RISE_TEXT_DEFAULTS.distance,
  easing = RISE_TEXT_DEFAULTS.easing,
  children,
  ...props
}: RiseTextProps) {
  return (
    <TextEntrance
      slot="rise-text"
      text={children}
      spoken={children}
      // Split letters can't kern, so the text doesn't either: nothing jumps as it splits and joins again.
      copyClassName="inline-block [font-kerning:none]"
      settings={{ duration, stagger, distance, easing }}
      play={(copy) => {
        const split = SplitText.create(copy, { type: "words,chars", aria: "none" });
        return gsap
          .from(split.chars, { opacity: 0, y: distance, duration: duration / 1000, ease: toEase(easing), stagger: stagger / 1000 })
          .eventCallback("onComplete", () => split.revert());
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
