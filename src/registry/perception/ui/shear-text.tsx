"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, SplitText, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface ShearTextOwnProps {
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
  /** Milliseconds each word takes, from 50 to 2000. @defaultValue 900 */
  duration?: number;
  /** Milliseconds between one word and the next, from 0 to 300. @defaultValue 70 */
  stagger?: number;
  /** Degrees each word leans as it starts, from 0 to 45. @defaultValue 16 */
  slant?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "power4.out" */
  easing?: string;
  /** The text. */
  children: string;
}

export const SHEAR_TEXT_DEFAULTS = { duration: 900, stagger: 70, slant: 16, easing: "power4.out" } as const;

type ShearTextProps = ShearTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text whose words straighten up from a slant as they arrive. Under reduced motion it fades in. */
export function ShearText({ duration = SHEAR_TEXT_DEFAULTS.duration, stagger = SHEAR_TEXT_DEFAULTS.stagger, slant = SHEAR_TEXT_DEFAULTS.slant, easing = SHEAR_TEXT_DEFAULTS.easing, children, ...props }: ShearTextProps) {
  return (
    <TextEntrance
      slot="shear-text"
      text={children}
      spoken={children}
      copyClassName="inline-block"
      settings={{ duration, stagger, slant, easing }}
      play={(copy) => {
        const split = SplitText.create(copy, { type: "words", aria: "none" });
        return gsap
          .from(split.words, { skewX: -slant, xPercent: -18, opacity: 0, transformOrigin: "0% 100%", duration: duration / 1000, stagger: stagger / 1000, ease: toEase(easing) })
          .eventCallback("onComplete", () => split.revert());
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
