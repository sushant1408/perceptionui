"use client";

import { useId, type ComponentProps, type ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, toEase, type Trigger } from "@/registry/perception/lib/text-motion";

export interface GrainTextOwnProps {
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
  /** Milliseconds the text takes to fill in, from 50 to 4000. @defaultValue 1400 */
  duration?: number;
  /** Pixels across each grain, from 1 to 8. @defaultValue 2 */
  grainSize?: number;
  /** How gradually each grain turns on, from 0.02 (sharp) to 0.6 (soft). @defaultValue 0.25 */
  softness?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "power1.inOut" */
  easing?: string;
  /** The text. */
  children: string;
}

export const GRAIN_TEXT_DEFAULTS = { duration: 1400, grainSize: 2, softness: 0.25, easing: "power1.inOut" } as const;

type GrainTextProps = GrainTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text that materializes out of film grain. Under reduced motion it fades in. */
export function GrainText({ duration = GRAIN_TEXT_DEFAULTS.duration, grainSize = GRAIN_TEXT_DEFAULTS.grainSize, softness = GRAIN_TEXT_DEFAULTS.softness, easing = GRAIN_TEXT_DEFAULTS.easing, children, ...props }: GrainTextProps) {
  // Each copy gets its own filter, so two on one page never share one.
  const id = `fx${useId().replace(/[^a-z0-9]/gi, "")}`;
  return (
    <TextEntrance
      slot="grain-text"
      text={children}
      spoken={children}
      copyClassName="relative inline-block"
      settings={{ duration, grainSize, softness, easing }}
      play={(copy) => {
        const text = copy.querySelector<HTMLElement>("[data-text-filtered]")!;
        gsap.set(text, { filter: `url(#${id})` });
        return gsap
          .timeline({ onComplete: () => gsap.set(text, { clearProps: "filter" }) })
          .fromTo(copy.querySelector("feFuncA"), { attr: { intercept: 0 } }, { attr: { intercept: (1 + softness) / softness }, duration: duration / 1000, ease: toEase(easing) });
      }}
      {...props}
    >
      <>
        <svg aria-hidden="true" className="absolute size-0">
          <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency={1 / grainSize / 2} numOctaves={2} seed={7} />
            {/* Fractal noise sits in a narrow band around 0.5: stretch it to 0..1, then into alpha. */}
            <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3 0 0 0 -1" />
            {/* Each grain turns on as the threshold sweeps past its value: alpha = (t - noise) / softness. */}
            <feComponentTransfer>
              <feFuncA type="linear" slope={-1 / softness} intercept={0} />
            </feComponentTransfer>
            <feComposite in="SourceGraphic" operator="in" />
          </filter>
        </svg>
        <span data-text-filtered="" className="block">
          {children}
        </span>
      </>
    </TextEntrance>
  );
}
