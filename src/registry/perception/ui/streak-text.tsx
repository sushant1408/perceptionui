"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, SplitText, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface StreakTextOwnProps {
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
  /** Milliseconds each word takes, from 50 to 2000. @defaultValue 800 */
  duration?: number;
  /** Milliseconds between one word and the next, from 0 to 300. @defaultValue 80 */
  stagger?: number;
  /** Pixels each word slides in from the left, from 8 to 160. @defaultValue 48 */
  travel?: number;
  /** Pixels of blur in the trail behind each word, from 0 to 30. @defaultValue 10 */
  trail?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "expo.out" */
  easing?: string;
  /** The text. */
  children: string;
}

export const STREAK_TEXT_DEFAULTS = { duration: 800, stagger: 80, travel: 48, trail: 10, easing: "expo.out" } as const;

type StreakTextProps = StreakTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text whose words slide in fast, trailing a blur that clears. Under reduced motion it fades in. */
export function StreakText({ duration = STREAK_TEXT_DEFAULTS.duration, stagger = STREAK_TEXT_DEFAULTS.stagger, travel = STREAK_TEXT_DEFAULTS.travel, trail = STREAK_TEXT_DEFAULTS.trail, easing = STREAK_TEXT_DEFAULTS.easing, children, ...props }: StreakTextProps) {
  return (
    <TextEntrance
      slot="streak-text"
      text={children}
      spoken={children}
      copyClassName="inline-block"
      settings={{ duration, stagger, travel, trail, easing }}
      play={(copy) => {
        const split = SplitText.create(copy, { type: "words", aria: "none" });
        return gsap
          .fromTo(
            split.words,
            { x: -travel, opacity: 0, textShadow: `${-travel * 0.5}px 0px ${trail}px rgba(128,128,128,0.6)` },
            { x: 0, opacity: 1, textShadow: "0px 0px 0px rgba(128,128,128,0)", duration: duration / 1000, stagger: stagger / 1000, ease: toEase(easing) },
          )
          .eventCallback("onComplete", () => split.revert());
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
