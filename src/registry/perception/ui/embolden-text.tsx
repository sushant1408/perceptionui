"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, SplitText, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface EmboldenTextOwnProps {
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
  /** Milliseconds between one letter and the next, from 0 to 120. @defaultValue 30 */
  stagger?: number;
  /**
   * The weight each letter starts at, from 100 to 500. It grows to the text's own weight.
   * @defaultValue 100
   */
  fromWeight?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "power3.out" */
  easing?: string;
  /** The text. */
  children: string;
}

export const EMBOLDEN_TEXT_DEFAULTS = { duration: 900, stagger: 30, fromWeight: 100, easing: "power3.out" } as const;

type EmboldenTextProps = EmboldenTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text whose letters grow from a hairline to their full weight. Under reduced motion it fades in. */
export function EmboldenText({ duration = EMBOLDEN_TEXT_DEFAULTS.duration, stagger = EMBOLDEN_TEXT_DEFAULTS.stagger, fromWeight = EMBOLDEN_TEXT_DEFAULTS.fromWeight, easing = EMBOLDEN_TEXT_DEFAULTS.easing, children, ...props }: EmboldenTextProps) {
  return (
    <TextEntrance
      slot="embolden-text"
      text={children}
      spoken={children}
      // Split letters can't kern, so the text doesn't either: nothing jumps as it splits and joins again.
      copyClassName="inline-block [font-kerning:none]"
      settings={{ duration, stagger, fromWeight, easing }}
      play={(copy) => {
        const split = SplitText.create(copy, { type: "words,chars", aria: "none" });
        // Weight changes a letter's width, so each letter holds its final width, to the fraction, while it grows.
        for (const char of split.chars as HTMLElement[]) {
          char.style.width = `${char.getBoundingClientRect().width}px`;
          char.style.textAlign = "center";
        }
        return gsap
          .from(split.chars, { fontWeight: fromWeight, opacity: 0, duration: duration / 1000, stagger: stagger / 1000, ease: toEase(easing) })
          .eventCallback("onComplete", () => split.revert());
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
