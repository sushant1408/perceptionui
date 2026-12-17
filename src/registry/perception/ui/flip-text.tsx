"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, SplitText, textEasing, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface FlipTextOwnProps {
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
  /** Milliseconds each letter takes. @defaultValue 700 */
  duration?: number;
  /** Milliseconds between one letter and the next. @defaultValue 25 */
  stagger?: number;
  /** Degrees letters start tipped back. @defaultValue 90 */
  angle?: number;
  /**
   * A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. `textEasing` from
   * `text-motion` has the named curves.
   * @defaultValue textEasing.out
   */
  easing?: string;
  /** The text. */
  children: string;
}

export const FLIP_TEXT_DEFAULTS = { duration: 700, stagger: 25, angle: 90, easing: textEasing.out } as const;

type FlipTextProps = FlipTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text whose letters tip up into place in 3D. Under reduced motion it fades in. */
export function FlipText({
  duration = FLIP_TEXT_DEFAULTS.duration,
  stagger = FLIP_TEXT_DEFAULTS.stagger,
  angle = FLIP_TEXT_DEFAULTS.angle,
  easing = FLIP_TEXT_DEFAULTS.easing,
  children,
  ...props
}: FlipTextProps) {
  return (
    <TextEntrance
      slot="flip-text"
      text={children}
      spoken={children}
      // Split letters can't kern, so the text doesn't either: nothing jumps as it splits and joins again.
      copyClassName="inline-block [font-kerning:none]"
      settings={{ duration, stagger, angle, easing }}
      play={(copy) => {
        const split = SplitText.create(copy, { type: "words,chars", aria: "none" });
        return gsap
          .from(split.chars, { opacity: 0, rotationX: angle, transformOrigin: "50% 100%", transformPerspective: 600, duration: duration / 1000, ease: toEase(easing), stagger: stagger / 1000 })
          .eventCallback("onComplete", () => split.revert());
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
