"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, SplitText, type Trigger } from "@/registry/perception/lib/text-motion";

export interface TypewriterTextOwnProps {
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
  /** Letters typed per second. @defaultValue 28 */
  speed?: number;
  /** How uneven the typing is, from 0 (machine) to 1. @defaultValue 0.35 */
  variance?: number;
  /** How many times longer it waits after punctuation. @defaultValue 4 */
  punctuationPause?: number;
  /**
   * The typing caret.
   * @remarks `"bar" | "block" | "none"`
   * @defaultValue "bar"
   */
  caret?: "bar" | "block" | "none";
  /** The text. */
  children: string;
}

export const TYPEWRITER_TEXT_DEFAULTS = { speed: 28, variance: 0.35, punctuationPause: 4, caret: "bar" } as const;

type TypewriterTextProps = TypewriterTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text typed out with a caret, a little unevenly, pausing at punctuation. Under reduced motion it fades in. */
export function TypewriterText({
  speed = TYPEWRITER_TEXT_DEFAULTS.speed,
  variance = TYPEWRITER_TEXT_DEFAULTS.variance,
  punctuationPause = TYPEWRITER_TEXT_DEFAULTS.punctuationPause,
  caret = TYPEWRITER_TEXT_DEFAULTS.caret,
  children,
  ...props
}: TypewriterTextProps) {
  return (
    <TextEntrance
      slot="typewriter-text"
      text={children}
      spoken={children}
      // Split letters can't kern, so the text doesn't either: nothing jumps as it splits and joins again.
      copyClassName="inline-block [font-kerning:none]"
      settings={{ speed, variance, punctuationPause, caret }}
      play={(copy) => {
        const mark = caret === "none" ? null : document.createElement("span");
        if (mark) {
          mark.setAttribute("data-text-caret", "");
          const bar = caret === "bar";
          Object.assign(mark.style, {
            display: "inline-block",
            height: "1em",
            verticalAlign: "-0.12em",
            background: "currentColor",
            width: bar ? "2px" : "0.55em",
            marginRight: bar ? "-2px" : "-0.55em",
            opacity: bar ? "1" : "0.35",
          });
        }
        const split = SplitText.create(copy, { type: "words,chars", aria: "none" });
        const chars = split.chars as HTMLElement[];
        gsap.set(chars, { visibility: "hidden" });
        if (mark) chars[0]?.before(mark);
        const tl = gsap.timeline({
          delay: 0.3,
          onComplete: () => {
            split.revert();
            if (!mark) return;
            copy.append(mark);
            gsap.to(mark, { opacity: 0, duration: 0.5, repeat: -1, yoyo: true, ease: "steps(1)" });
          },
        });
        let t = 0;
        chars.forEach((char, i) => {
          tl.set(char, { visibility: "visible" }, t);
          if (mark) tl.call(() => void char.after(mark), undefined, t);
          const wobble = 1 + (Math.random() * 2 - 1) * variance;
          const stop = /[.,!?;:]/.test(char.textContent ?? "") ? punctuationPause : 1;
          if (i < chars.length - 1) t += (1 / speed) * wobble * stop;
        });
        return () => mark?.remove();
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
