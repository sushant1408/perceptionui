"use client";

import { useId, type ComponentProps, type ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface LiquidTextOwnProps {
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
  /** Milliseconds the ripple takes to settle, from 50 to 4000. @defaultValue 1800 */
  duration?: number;
  /** Pixels the ripple pushes the letters at first, from 2 to 40. @defaultValue 14 */
  amplitude?: number;
  /** How many ripples cross the text, from 2 to 40. @defaultValue 14 */
  ripples?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "power2.out" */
  easing?: string;
  /** The text. */
  children: string;
}

export const LIQUID_TEXT_DEFAULTS = { duration: 1800, amplitude: 14, ripples: 14, easing: "power2.out" } as const;

type LiquidTextProps = LiquidTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text that arrives warped by a ripple, which settles flat. Under reduced motion it fades in. */
export function LiquidText({ duration = LIQUID_TEXT_DEFAULTS.duration, amplitude = LIQUID_TEXT_DEFAULTS.amplitude, ripples = LIQUID_TEXT_DEFAULTS.ripples, easing = LIQUID_TEXT_DEFAULTS.easing, children, ...props }: LiquidTextProps) {
  // Each copy gets its own filter, so two on one page never share one.
  const id = `fx${useId().replace(/[^a-z0-9]/gi, "")}`;
  return (
    <TextEntrance
      slot="liquid-text"
      text={children}
      spoken={children}
      copyClassName="relative inline-block"
      settings={{ duration, amplitude, ripples, easing }}
      play={(copy) => {
        const text = copy.querySelector<HTMLElement>("[data-text-filtered]")!;
        const seconds = duration / 1000;
        const ease = toEase(easing);
        gsap.set(text, { filter: `url(#${id})` });
        return gsap
          .timeline({ onComplete: () => gsap.set(text, { clearProps: "filter,opacity" }) })
          .fromTo(copy.querySelector("feDisplacementMap"), { attr: { scale: amplitude * 2 } }, { attr: { scale: 0 }, duration: seconds, ease }, 0)
          .fromTo(copy.querySelector("feTurbulence"), { attr: { baseFrequency: `${ripples * 0.0012} ${ripples * 0.004}` } }, { attr: { baseFrequency: `${ripples * 0.0006} ${ripples * 0.002}` }, duration: seconds, ease }, 0)
          .fromTo(text, { opacity: 0 }, { opacity: 1, duration: seconds * 0.35, ease: "power1.out" }, 0);
      }}
      {...props}
    >
      <>
        <svg aria-hidden="true" className="absolute size-0">
          <filter id={id} x="-10%" y="-50%" width="120%" height="200%">
            <feTurbulence type="fractalNoise" baseFrequency={`${ripples * 0.0012} ${ripples * 0.004}`} numOctaves={1} seed={3} />
            <feDisplacementMap in="SourceGraphic" scale={0} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
        <span data-text-filtered="" className="block">
          {children}
        </span>
      </>
    </TextEntrance>
  );
}
