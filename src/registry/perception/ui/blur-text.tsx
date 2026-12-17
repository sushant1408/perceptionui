"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, SplitText, textEasing, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface BlurTextOwnProps {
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
  /** Milliseconds each word takes. @defaultValue 800 */
  duration?: number;
  /** Milliseconds between one word and the next. @defaultValue 80 */
  stagger?: number;
  /** Pixels of blur at the start. @defaultValue 10 */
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

export const BLUR_TEXT_DEFAULTS = { duration: 800, stagger: 80, blur: 10, easing: textEasing.out } as const;

type BlurTextProps = BlurTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text whose words come into focus as they rise. Under reduced motion it fades in. */
export function BlurText({
  duration = BLUR_TEXT_DEFAULTS.duration,
  stagger = BLUR_TEXT_DEFAULTS.stagger,
  blur = BLUR_TEXT_DEFAULTS.blur,
  easing = BLUR_TEXT_DEFAULTS.easing,
  children,
  ...props
}: BlurTextProps) {
  return (
    <TextEntrance
      slot="blur-text"
      text={children}
      spoken={children}
      copyClassName="inline-block"
      settings={{ duration, stagger, blur, easing }}
      play={(copy) => {
        const split = SplitText.create(copy, { type: "words", aria: "none" });
        return gsap
          .from(split.words, { opacity: 0, filter: `blur(${blur}px)`, yPercent: 13, duration: duration / 1000, ease: toEase(easing), stagger: stagger / 1000 })
          .eventCallback("onComplete", () => split.revert());
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
