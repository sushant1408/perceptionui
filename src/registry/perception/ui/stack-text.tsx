"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, SplitText, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface StackTextOwnProps {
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
  /** Milliseconds each line takes, from 50 to 2000. @defaultValue 1100 */
  duration?: number;
  /** Milliseconds between one line and the next, from 0 to 200. @defaultValue 40 */
  stagger?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "expo.out" */
  easing?: string;
  /** The text. */
  children: string;
}

export const STACK_TEXT_DEFAULTS = { duration: 1100, stagger: 40, easing: "expo.out" } as const;

type StackTextProps = StackTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text whose lines start piled on the first one and spread apart. Under reduced motion it fades in. */
export function StackText({ duration = STACK_TEXT_DEFAULTS.duration, stagger = STACK_TEXT_DEFAULTS.stagger, easing = STACK_TEXT_DEFAULTS.easing, children, ...props }: StackTextProps) {
  return (
    <TextEntrance
      slot="stack-text"
      text={children}
      spoken={children}
      copyClassName="block"
      settings={{ duration, stagger, easing }}
      play={(copy) => {
        // Lines shrink-wrap the widest one while split; the box keeps its layout width, so nothing beside it moves.
        gsap.set(copy, { width: parseFloat(getComputedStyle(copy).width), autoRound: false });
        const split = SplitText.create(copy, { type: "lines", aria: "none" });
        const top = (split.lines[0] as HTMLElement | undefined)?.offsetTop ?? 0;
        return gsap
          .from(split.lines, {
            y: (_i: number, line: HTMLElement) => top - line.offsetTop,
            opacity: (i: number) => (i ? 0 : 1),
            duration: duration / 1000,
            stagger: stagger / 1000,
            ease: toEase(easing),
          })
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
