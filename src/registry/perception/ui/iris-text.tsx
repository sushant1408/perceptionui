"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface IrisTextOwnProps {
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
  /** Milliseconds the circle takes to open, from 50 to 3000. @defaultValue 1300 */
  duration?: number;
  /** Where the circle opens from: `"center"`, `"left"` or `"bottom-left"`. @defaultValue "center" */
  origin?: "center" | "left" | "bottom-left";
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "power3.inOut" */
  easing?: string;
  /** The text. */
  children: string;
}

export const IRIS_TEXT_DEFAULTS = { duration: 1300, origin: "center", easing: "power3.inOut" } as const;

type IrisTextProps = IrisTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text that opens up through a growing circle. Under reduced motion it fades in. */
export function IrisText({ duration = IRIS_TEXT_DEFAULTS.duration, origin = IRIS_TEXT_DEFAULTS.origin, easing = IRIS_TEXT_DEFAULTS.easing, children, ...props }: IrisTextProps) {
  const at = ({ center: "50% 50%", left: "0% 50%", "bottom-left": "0% 100%" } as const)[origin];
  return (
    <TextEntrance
      slot="iris-text"
      text={children}
      spoken={children}
      copyClassName="inline-block"
      settings={{ duration, origin, easing }}
      play={(copy) => {
        return gsap
          .fromTo(copy, { clipPath: `circle(0% at ${at})` }, { clipPath: `circle(150% at ${at})`, duration: duration / 1000, ease: toEase(easing) })
          .eventCallback("onComplete", () => gsap.set(copy, { clearProps: "clipPath" }));
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
