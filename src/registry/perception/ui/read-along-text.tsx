"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, SplitText, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface ReadAlongTextOwnProps {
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
  /**
   * Milliseconds between one word lighting up and the next, from 60 to 600.
   * @defaultValue 180
   */
  perWord?: number;
  /** How bright words are before they light up, from 0 to 0.6. @defaultValue 0.18 */
  dim?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "power2.out" */
  easing?: string;
  /** The text. */
  children: string;
}

export const READ_ALONG_TEXT_DEFAULTS = { perWord: 180, dim: 0.18, easing: "power2.out" } as const;

type ReadAlongTextProps = ReadAlongTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text whose words light up one at a time, at reading pace. Under reduced motion it fades in. */
export function ReadAlongText({ perWord = READ_ALONG_TEXT_DEFAULTS.perWord, dim = READ_ALONG_TEXT_DEFAULTS.dim, easing = READ_ALONG_TEXT_DEFAULTS.easing, children, ...props }: ReadAlongTextProps) {
  return (
    <TextEntrance
      slot="read-along-text"
      text={children}
      spoken={children}
      copyClassName="inline-block"
      settings={{ perWord, dim, easing }}
      play={(copy) => {
        const split = SplitText.create(copy, { type: "words", aria: "none" });
        return gsap
          .fromTo(split.words, { opacity: dim }, { opacity: 1, duration: 0.35, stagger: perWord / 1000, ease: toEase(easing) })
          .eventCallback("onComplete", () => split.revert());
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
