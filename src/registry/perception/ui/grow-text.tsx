"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, SplitText, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface GrowTextOwnProps {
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
  /** Milliseconds each letter takes, from 50 to 2000. @defaultValue 800 */
  duration?: number;
  /** Milliseconds between one letter and the next, from 0 to 100. @defaultValue 24 */
  stagger?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "expo.out" */
  easing?: string;
  /** The text. */
  children: string;
}

export const GROW_TEXT_DEFAULTS = { duration: 800, stagger: 24, easing: "expo.out" } as const;

type GrowTextProps = GrowTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text whose letters grow up out of the baseline. Under reduced motion it fades in. */
export function GrowText({ duration = GROW_TEXT_DEFAULTS.duration, stagger = GROW_TEXT_DEFAULTS.stagger, easing = GROW_TEXT_DEFAULTS.easing, children, ...props }: GrowTextProps) {
  return (
    <TextEntrance
      slot="grow-text"
      text={children}
      spoken={children}
      // Split letters can't kern, so the text doesn't either: nothing jumps as it splits and joins again.
      copyClassName="inline-block [font-kerning:none]"
      settings={{ duration, stagger, easing }}
      play={(copy) => {
        const split = SplitText.create(copy, { type: "words,chars", aria: "none" });
        return gsap
          .from(split.chars, { scaleY: 0, opacity: 0, transformOrigin: "50% 85%", duration: duration / 1000, stagger: stagger / 1000, ease: toEase(easing) })
          .eventCallback("onComplete", () => split.revert());
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
