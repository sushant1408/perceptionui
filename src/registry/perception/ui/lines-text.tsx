"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, SplitText, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface LinesTextOwnProps {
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
  /** Milliseconds each line takes, from 50 to 2000. @defaultValue 1000 */
  duration?: number;
  /** Milliseconds between one line and the next, from 0 to 400. @defaultValue 120 */
  stagger?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "expo.out" */
  easing?: string;
  /** The text. */
  children: string;
}

export const LINES_TEXT_DEFAULTS = { duration: 1000, stagger: 120, easing: "expo.out" } as const;

type LinesTextProps = LinesTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text whose lines rise into place, each from behind its own edge. Under reduced motion it fades in. */
export function LinesText({ duration = LINES_TEXT_DEFAULTS.duration, stagger = LINES_TEXT_DEFAULTS.stagger, easing = LINES_TEXT_DEFAULTS.easing, children, ...props }: LinesTextProps) {
  return (
    <TextEntrance
      slot="lines-text"
      text={children}
      spoken={children}
      copyClassName="block"
      settings={{ duration, stagger, easing }}
      play={(copy) => {
        // Lines shrink-wrap the widest one while split; the box keeps its layout width, so nothing beside it moves.
        gsap.set(copy, { width: parseFloat(getComputedStyle(copy).width), autoRound: false });
        const split = SplitText.create(copy, { type: "lines", mask: "lines", aria: "none" });
        return gsap
          .from(split.lines, { yPercent: 110, duration: duration / 1000, stagger: stagger / 1000, ease: toEase(easing) })
          .eventCallback("onComplete", () => {
            split.revert();
            gsap.set(copy, { clearProps: "width" });
          });
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
