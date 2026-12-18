"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, textEasing, toEase, type Trigger } from "@/registry/perception/lib/text-motion";
import { cn } from "@/registry/perception/lib/utils";

export interface HalvesTextOwnProps {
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
  /** Milliseconds each half takes. @defaultValue 900 */
  duration?: number;
  /** Pixels each half travels. @defaultValue 60 */
  distance?: number;
  /** Milliseconds the bottom half waits after the top. @defaultValue 80 */
  secondDelay?: number;
  /**
   * A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. `textEasing` from
   * `text-motion` has the named curves.
   * @defaultValue textEasing.outExpo
   */
  easing?: string;
  /** The text. */
  children: string;
}

export const HALVES_TEXT_DEFAULTS = { duration: 900, distance: 60, secondDelay: 80, easing: textEasing.outExpo } as const;

type HalvesTextProps = HalvesTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text whose top and bottom halves slide in from opposite sides. Under reduced motion it fades in. */
export function HalvesText({
  duration = HALVES_TEXT_DEFAULTS.duration,
  distance = HALVES_TEXT_DEFAULTS.distance,
  secondDelay = HALVES_TEXT_DEFAULTS.secondDelay,
  easing = HALVES_TEXT_DEFAULTS.easing,
  children,
  ...props
}: HalvesTextProps) {
  return (
    <TextEntrance
      slot="halves-text"
      text={children}
      spoken={children}
      copyClassName="inline-grid"
      settings={{ duration, distance, secondDelay, easing }}
      play={(copy) => {
        const [top, bottom] = copy.querySelectorAll<HTMLElement>("[data-text-half]");
        const half = { duration: duration / 1000, ease: toEase(easing), opacity: 0, clearProps: "transform,opacity" };
        return gsap
          .timeline()
          .from(top, { ...half, x: -distance }, 0)
          .from(bottom, { ...half, x: distance }, secondDelay / 1000);
      }}
      {...props}
    >
      {(["top", "bottom"] as const).map((half) => (
        <span
          key={half}
          data-text-half={half}
          className={cn("[grid-area:1/1]", half === "top" ? "[clip-path:inset(0_0_50%_0)]" : "[clip-path:inset(50%_0_0_0)]")}
        >
          {children}
        </span>
      ))}
    </TextEntrance>
  );
}
