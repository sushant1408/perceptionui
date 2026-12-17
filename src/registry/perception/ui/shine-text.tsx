"use client";

import type { ComponentProps, CSSProperties, ElementType } from "react";
import { TextLooping } from "@/registry/perception/lib/text-looping";
import { gsap, textEasing, toEase } from "@/registry/perception/lib/text-motion";

export interface ShineTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /** Stops the loop. Wire it to a pause control when the loop sits beside text people read. @defaultValue false */
  paused?: boolean;
  /** Milliseconds the band takes to cross. @defaultValue 1800 */
  duration?: number;
  /** Milliseconds between one pass and the next. @defaultValue 2000 */
  rest?: number;
  /** Width of the band, in percent. @defaultValue 12 */
  band?: number;
  /**
   * Opacity of the text under the band. At 0.45 it suits display-size text; body-size text needs
   * 0.6 or more to stay readable.
   * @defaultValue 0.45
   */
  dim?: number;
  /** The text. */
  children: string;
}

export const SHINE_TEXT_DEFAULTS = { duration: 1800, rest: 2000, band: 12, dim: 0.45 } as const;

type ShineTextProps = ShineTextOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * Text that a band of light passes over, then rests. It stops while hovered, off-screen or
 * `paused`, and shows plain text under reduced motion.
 */
export function ShineText({
  duration = SHINE_TEXT_DEFAULTS.duration,
  rest = SHINE_TEXT_DEFAULTS.rest,
  band = SHINE_TEXT_DEFAULTS.band,
  dim = SHINE_TEXT_DEFAULTS.dim,
  children,
  style,
  ...props
}: ShineTextProps) {
  return (
    <TextLooping
      slot="shine-text"
      text={children}
      spoken={children}
      settings={{ duration, rest }}
      style={{ "--text-dim": dim, "--text-band": `${band}%`, ...style } as CSSProperties}
      build={(copy) =>
        gsap
          .timeline({ repeat: -1, repeatDelay: rest / 1000 })
          .fromTo(copy.querySelector("[data-text-band]"), { maskPosition: "100% 0%" }, { maskPosition: "0% 0%", duration: duration / 1000, ease: toEase(textEasing.inOut) })
      }
      {...props}
    >
      <span className="inline-grid">
        <span data-text-base="" className="[grid-area:1/1] opacity-(--text-dim) motion-reduce:opacity-100">
          {children}
        </span>
        <span
          data-text-band=""
          className="[grid-area:1/1] [mask-image:linear-gradient(100deg,transparent_calc(50%-var(--text-band)),#000_50%,transparent_calc(50%+var(--text-band)))] [mask-position:100%_0] [mask-repeat:no-repeat] [mask-size:300%_100%] motion-reduce:hidden"
        >
          {children}
        </span>
      </span>
    </TextLooping>
  );
}
