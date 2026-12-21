"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, SplitText, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface DepthTextOwnProps {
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
  /** Milliseconds each word takes, from 50 to 2000. @defaultValue 1200 */
  duration?: number;
  /** Milliseconds between one word and the next, from 0 to 300. @defaultValue 90 */
  stagger?: number;
  /** Pixels away each word starts, from 50 to 1200. @defaultValue 420 */
  distance?: number;
  /** Pixels of blur each word starts with, from 0 to 20. @defaultValue 8 */
  blur?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "expo.out" */
  easing?: string;
  /** The text. */
  children: string;
}

export const DEPTH_TEXT_DEFAULTS = { duration: 1200, stagger: 90, distance: 420, blur: 8, easing: "expo.out" } as const;

type DepthTextProps = DepthTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text whose words travel in from far away, coming into focus. Under reduced motion it fades in. */
export function DepthText({ duration = DEPTH_TEXT_DEFAULTS.duration, stagger = DEPTH_TEXT_DEFAULTS.stagger, distance = DEPTH_TEXT_DEFAULTS.distance, blur = DEPTH_TEXT_DEFAULTS.blur, easing = DEPTH_TEXT_DEFAULTS.easing, children, ...props }: DepthTextProps) {
  return (
    <TextEntrance
      slot="depth-text"
      text={children}
      spoken={children}
      copyClassName="inline-block"
      settings={{ duration, stagger, distance, blur, easing }}
      play={(copy) => {
        // Perspective gives the words somewhere to travel from; it goes when they arrive.
        gsap.set(copy, { perspective: 900 });
        const split = SplitText.create(copy, { type: "words", aria: "none" });
        return gsap
          .from(split.words, { z: -distance, opacity: 0, filter: `blur(${blur}px)`, duration: duration / 1000, stagger: stagger / 1000, ease: toEase(easing) })
          .eventCallback("onComplete", () => {
            split.revert();
            gsap.set(copy, { clearProps: "perspective" });
          });
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
