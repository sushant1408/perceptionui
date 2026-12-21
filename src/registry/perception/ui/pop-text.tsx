"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { bounceEase, gsap, SplitText, type Trigger } from "@/registry/perception/lib/text-motion";

export interface PopTextOwnProps {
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
  /** Milliseconds each letter takes. @defaultValue 500 */
  duration?: number;
  /** Milliseconds between one letter and the next. @defaultValue 22 */
  stagger?: number;
  /** How far letters overshoot, from 0 (none) to 1. @defaultValue 0.4 */
  bounce?: number;
  /** The scale letters start at. @defaultValue 0.3 */
  fromScale?: number;
  /** The text. */
  children: string;
}

export const POP_TEXT_DEFAULTS = { duration: 500, stagger: 22, bounce: 0.4, fromScale: 0.3 } as const;

type PopTextProps = PopTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text whose letters spring up from small, with a little overshoot. Under reduced motion it fades in. */
export function PopText({
  duration = POP_TEXT_DEFAULTS.duration,
  stagger = POP_TEXT_DEFAULTS.stagger,
  bounce = POP_TEXT_DEFAULTS.bounce,
  fromScale = POP_TEXT_DEFAULTS.fromScale,
  children,
  ...props
}: PopTextProps) {
  return (
    <TextEntrance
      slot="pop-text"
      text={children}
      spoken={children}
      // Split letters can't kern, so the text doesn't either: nothing jumps as it splits and joins again.
      copyClassName="inline-block [font-kerning:none]"
      settings={{ duration, stagger, bounce, fromScale }}
      play={(copy) => {
        const split = SplitText.create(copy, { type: "words,chars", aria: "none" });
        return gsap
          .from(split.chars, { opacity: 0, scale: fromScale, duration: duration / 1000, ease: bounceEase(bounce), stagger: stagger / 1000 })
          .eventCallback("onComplete", () => split.revert());
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
