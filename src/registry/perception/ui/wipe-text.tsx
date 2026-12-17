"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, textEasing, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface WipeTextOwnProps {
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
  /** Milliseconds the sweep takes. @defaultValue 1200 */
  duration?: number;
  /** Width of the soft edge, in percent. @defaultValue 20 */
  softness?: number;
  /**
   * A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. `textEasing` from
   * `text-motion` has the named curves.
   * @defaultValue textEasing.inOut
   */
  easing?: string;
  /** The text. */
  children: string;
}

export const WIPE_TEXT_DEFAULTS = { duration: 1200, softness: 20, easing: textEasing.inOut } as const;

type WipeTextProps = WipeTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text that a soft edge sweeps in. Under reduced motion it fades in. */
export function WipeText({
  duration = WIPE_TEXT_DEFAULTS.duration,
  softness = WIPE_TEXT_DEFAULTS.softness,
  easing = WIPE_TEXT_DEFAULTS.easing,
  children,
  ...props
}: WipeTextProps) {
  return (
    <TextEntrance
      slot="wipe-text"
      text={children}
      spoken={children}
      copyClassName="inline-block"
      settings={{ duration, softness, easing }}
      play={(copy) => {
        const edge = softness / 2;
        return gsap.fromTo(
          copy,
          {
            maskImage: `linear-gradient(90deg, #000 ${50 - edge}%, transparent ${50 + edge}%)`,
            maskRepeat: "no-repeat",
            maskSize: "300% 100%",
            maskPosition: "100% 0%",
          },
          { maskPosition: "0% 0%", duration: duration / 1000, ease: toEase(easing), clearProps: "maskImage,maskRepeat,maskSize,maskPosition" },
        );
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
