"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface BlindsTextOwnProps {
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
  /** Milliseconds the slats take to open, from 50 to 2000. @defaultValue 1100 */
  duration?: number;
  /** Pixels from one slat to the next, from 2 to 24. @defaultValue 6 */
  slat?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "power2.inOut" */
  easing?: string;
  /** The text. */
  children: string;
}

export const BLINDS_TEXT_DEFAULTS = { duration: 1100, slat: 6, easing: "power2.inOut" } as const;

type BlindsTextProps = BlindsTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text that shows through thin horizontal slats as they open. Under reduced motion it fades in. */
export function BlindsText({ duration = BLINDS_TEXT_DEFAULTS.duration, slat = BLINDS_TEXT_DEFAULTS.slat, easing = BLINDS_TEXT_DEFAULTS.easing, children, ...props }: BlindsTextProps) {
  return (
    <TextEntrance
      slot="blinds-text"
      text={children}
      spoken={children}
      copyClassName="inline-block"
      settings={{ duration, slat, easing }}
      play={(copy) => {
        gsap.set(copy, { maskImage: `repeating-linear-gradient(to bottom, #000 0 var(--open), transparent var(--open) ${slat}px)` });
        return gsap
          .fromTo(copy, { "--open": "0px" }, { "--open": `${slat}px`, duration: duration / 1000, ease: toEase(easing) })
          .eventCallback("onComplete", () => gsap.set(copy, { clearProps: "all" }));
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
