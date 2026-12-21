"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, SplitText, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface AfterglowTextOwnProps {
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
  /** Milliseconds each letter takes to cool, from 50 to 3000. @defaultValue 1400 */
  duration?: number;
  /** Milliseconds between one letter and the next, from 0 to 120. @defaultValue 28 */
  stagger?: number;
  /** Pixels of glow around each letter as it lands, from 0 to 40. @defaultValue 16 */
  glow?: number;
  /**
   * The color letters land in: any CSS color. Pass your brand color, since a black-and-white theme's primary barely glows.
   * @defaultValue "var(--primary)"
   */
  color?: string;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "power2.out" */
  easing?: string;
  /** The text. */
  children: string;
}

export const AFTERGLOW_TEXT_DEFAULTS = { duration: 1400, stagger: 28, glow: 16, color: "var(--primary)", easing: "power2.out" } as const;

type AfterglowTextProps = AfterglowTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text whose letters land glowing in a color and cool to the text color. Under reduced motion it fades in. */
export function AfterglowText({ duration = AFTERGLOW_TEXT_DEFAULTS.duration, stagger = AFTERGLOW_TEXT_DEFAULTS.stagger, glow = AFTERGLOW_TEXT_DEFAULTS.glow, color = AFTERGLOW_TEXT_DEFAULTS.color, easing = AFTERGLOW_TEXT_DEFAULTS.easing, children, ...props }: AfterglowTextProps) {
  return (
    <TextEntrance
      slot="afterglow-text"
      text={children}
      spoken={children}
      // Split letters can't kern, so the text doesn't either: nothing jumps as it splits and joins again.
      copyClassName="inline-block [font-kerning:none]"
      settings={{ duration, stagger, glow, color, easing }}
      play={(copy) => {
        const split = SplitText.create(copy, { type: "words,chars", aria: "none" });
        // Each letter mixes the color with its own text color by --glow, so it cools to whatever color the text has.
        gsap.set(split.chars, {
          "--glow": 1,
          color: `color-mix(in oklch, ${color} calc(var(--glow) * 100%), currentColor)`,
          textShadow: `0 0 calc(var(--glow) * ${glow}px) color-mix(in oklch, ${color} calc(var(--glow) * 80%), transparent)`,
        });
        return gsap
          .timeline({ onComplete: () => split.revert() })
          .from(split.chars, { opacity: 0, duration: 0.25, stagger: stagger / 1000 }, 0)
          .to(split.chars, { "--glow": 0, duration: duration / 1000, stagger: stagger / 1000, ease: toEase(easing) }, 0);
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
