"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, SplitText, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface DiagonalTextOwnProps {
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
  /** Milliseconds each letter takes, from 50 to 2000. @defaultValue 700 */
  duration?: number;
  /** Milliseconds between one letter and the next, from 0 to 150. @defaultValue 40 */
  stagger?: number;
  /**
   * Where the sweep starts: `"top-left"`, `"center"`, `"edges"` or `"bottom-right"`.
   * @defaultValue "top-left"
   */
  from?: "top-left" | "center" | "edges" | "bottom-right";
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "power3.out" */
  easing?: string;
  /** The text. */
  children: string;
}

export const DIAGONAL_TEXT_DEFAULTS = { duration: 700, stagger: 40, from: "top-left", easing: "power3.out" } as const;

type DiagonalTextProps = DiagonalTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text revealed in one sweep across every line, corner to corner. Under reduced motion it fades in. */
export function DiagonalText({ duration = DIAGONAL_TEXT_DEFAULTS.duration, stagger = DIAGONAL_TEXT_DEFAULTS.stagger, from = DIAGONAL_TEXT_DEFAULTS.from, easing = DIAGONAL_TEXT_DEFAULTS.easing, children, ...props }: DiagonalTextProps) {
  const start = ({ "top-left": "start", center: "center", edges: "edges", "bottom-right": "end" } as const)[from];
  return (
    <TextEntrance
      slot="diagonal-text"
      text={children}
      spoken={children}
      // Split letters can't kern, so the text doesn't either: nothing jumps as it splits and joins again.
      copyClassName="inline-block [font-kerning:none]"
      settings={{ duration, stagger, from, easing }}
      play={(copy) => {
        const split = SplitText.create(copy, { type: "words,chars", aria: "none" });
        return gsap
          .from(split.chars, { opacity: 0, y: 10, filter: "blur(4px)", duration: duration / 1000, stagger: { each: stagger / 1000, grid: "auto", from: start }, ease: toEase(easing) })
          .eventCallback("onComplete", () => split.revert());
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
