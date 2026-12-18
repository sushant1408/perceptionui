"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface InkTextOwnProps {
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
  /** Milliseconds the fill takes, from 50 to 4000. @defaultValue 1600 */
  duration?: number;
  /**
   * How soft the ink's top edge is, as a percent of the text's height, from 0 to 60.
   * @defaultValue 18
   */
  softness?: number;
  /**
   * Pixels of outline the letters show before the ink reaches them, from 0 to 3.
   * @defaultValue 1
   */
  outline?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "power2.inOut" */
  easing?: string;
  /** The text. */
  children: string;
}

export const INK_TEXT_DEFAULTS = { duration: 1600, softness: 18, outline: 1, easing: "power2.inOut" } as const;

type InkTextProps = InkTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text drawn as an outline that fills with ink from the bottom up. Under reduced motion it fades in. */
export function InkText({ duration = INK_TEXT_DEFAULTS.duration, softness = INK_TEXT_DEFAULTS.softness, outline = INK_TEXT_DEFAULTS.outline, easing = INK_TEXT_DEFAULTS.easing, children, ...props }: InkTextProps) {
  return (
    <TextEntrance
      slot="ink-text"
      text={children}
      spoken={children}
      copyClassName="inline-block"
      settings={{ duration, softness, outline, easing }}
      play={(copy) => {
        // The ink is the text's own color, read before the letters turn into an outline.
        const ink = getComputedStyle(copy).color;
        gsap.set(copy, {
          color: "transparent",
          WebkitTextStroke: `${outline}px ${ink}`,
          backgroundImage: `linear-gradient(to top, ${ink} var(--lvl), transparent calc(var(--lvl) + ${softness}%))`,
          backgroundClip: "text",
          WebkitBackgroundClip: "text",
        });
        return gsap
          .fromTo(copy, { "--lvl": `${-softness}%` }, { "--lvl": "100%", duration: duration / 1000, ease: toEase(easing) })
          .eventCallback("onComplete", () => gsap.set(copy, { clearProps: "all" }));
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
