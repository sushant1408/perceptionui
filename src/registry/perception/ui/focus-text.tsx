"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, SplitText, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface FocusTextOwnProps {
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
  /** Milliseconds each letter takes, from 50 to 2000. @defaultValue 900 */
  duration?: number;
  /** Milliseconds between one letter and the next, from 0 to 80. @defaultValue 22 */
  stagger?: number;
  /** Pixels of blur each letter starts with, from 0 to 24. @defaultValue 10 */
  blur?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "power3.out" */
  easing?: string;
  /** The text. */
  children: string;
}

export const FOCUS_TEXT_DEFAULTS = { duration: 900, stagger: 22, blur: 10, easing: "power3.out" } as const;

type FocusTextProps = FocusTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text that comes into focus from the center outward. Under reduced motion it fades in. */
export function FocusText({ duration = FOCUS_TEXT_DEFAULTS.duration, stagger = FOCUS_TEXT_DEFAULTS.stagger, blur = FOCUS_TEXT_DEFAULTS.blur, easing = FOCUS_TEXT_DEFAULTS.easing, children, ...props }: FocusTextProps) {
  return (
    <TextEntrance
      slot="focus-text"
      text={children}
      spoken={children}
      // Split letters can't kern, so the text doesn't either: nothing jumps as it splits and joins again.
      copyClassName="inline-block [font-kerning:none]"
      settings={{ duration, stagger, blur, easing }}
      play={(copy) => {
        const split = SplitText.create(copy, { type: "words,chars", aria: "none" });
        return gsap
          .from(split.chars, { filter: `blur(${blur}px)`, opacity: 0, scale: 1.15, duration: duration / 1000, stagger: { each: stagger / 1000, from: "center" }, ease: toEase(easing) })
          .eventCallback("onComplete", () => split.revert());
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
