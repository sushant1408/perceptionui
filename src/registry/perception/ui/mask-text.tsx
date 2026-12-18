"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, SplitText, textEasing, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface MaskTextOwnProps {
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
  /** Milliseconds each word takes. @defaultValue 750 */
  duration?: number;
  /** Milliseconds between one word and the next. @defaultValue 60 */
  stagger?: number;
  /**
   * A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. `textEasing` from
   * `text-motion` has the named curves.
   * @defaultValue textEasing.outExpo
   */
  easing?: string;
  /** The text. */
  children: string;
}

export const MASK_TEXT_DEFAULTS = { duration: 750, stagger: 60, easing: textEasing.outExpo } as const;

type MaskTextProps = MaskTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text whose words slide up from behind their own line. Under reduced motion it fades in. */
export function MaskText({
  duration = MASK_TEXT_DEFAULTS.duration,
  stagger = MASK_TEXT_DEFAULTS.stagger,
  easing = MASK_TEXT_DEFAULTS.easing,
  children,
  ...props
}: MaskTextProps) {
  return (
    <TextEntrance
      slot="mask-text"
      text={children}
      spoken={children}
      copyClassName="inline-block"
      settings={{ duration, stagger, easing }}
      play={(copy) => {
        const split = SplitText.create(copy, { type: "words", aria: "none", mask: "words" });
        gsap.set(split.masks, { paddingBottom: "0.14em", marginBottom: "-0.14em", paddingInline: "0.06em", marginInline: "-0.06em" });
        return gsap
          .from(split.words, { yPercent: 115, duration: duration / 1000, ease: toEase(easing), stagger: stagger / 1000 })
          .eventCallback("onComplete", () => split.revert());
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
