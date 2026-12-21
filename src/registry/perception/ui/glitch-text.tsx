"use client";

import type { ComponentProps, ElementType } from "react";
import { TextLooping } from "@/registry/perception/lib/text-looping";
import { gsap } from "@/registry/perception/lib/text-motion";
import { cn } from "@/registry/perception/lib/utils";

export interface GlitchTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /** Stops the loop. Wire it to a pause control when the loop sits beside text people read. @defaultValue false */
  paused?: boolean;
  /** Milliseconds between bursts, 2000 at the least. @defaultValue 3000 */
  every?: number;
  /** Pixels the copies shift. @defaultValue 4 */
  offset?: number;
  /** The text. */
  children: string;
}

export const GLITCH_TEXT_DEFAULTS = { every: 3000, offset: 4 } as const;

/** The five slices of one burst, as fractions of the time between bursts. */
const slices = [
  { at: 0, clipPath: "inset(10% 0% 70% 0%)", x: -1 },
  { at: 0.015, clipPath: "inset(55% 0% 20% 0%)", x: 1 },
  { at: 0.03, clipPath: "inset(30% 0% 45% 0%)", x: -0.5 },
  { at: 0.045, clipPath: "inset(75% 0% 5% 0%)", x: 1 },
  { at: 0.06, clipPath: "inset(0% 0% 85% 0%)", x: -1 },
];

// A stopped loop holds its current frame, which may be a shifted slice, so the copies hide while stopped.
const sliced = "[grid-area:1/1] opacity-0 motion-reduce:hidden in-[[data-text-loop][data-running=false]]:invisible";

type GlitchTextProps = GlitchTextOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * Text that flashes short bursts of sliced, offset copies, at most once every 2 seconds. The copies
 * take your theme's `primary` and muted colors. It stops while hovered, off-screen or `paused`,
 * and shows plain text under reduced motion.
 */
export function GlitchText({ every = GLITCH_TEXT_DEFAULTS.every, offset = GLITCH_TEXT_DEFAULTS.offset, children, ...props }: GlitchTextProps) {
  return (
    <TextLooping
      slot="glitch-text"
      text={children}
      spoken={children}
      settings={{ every, offset }}
      build={(copy) => {
        const gap = Math.max(every, 2000) / 1000;
        const [first, second] = copy.querySelectorAll("[data-text-glitch]");
        const tl = gsap.timeline({ repeat: -1 });
        for (const slice of slices) {
          tl.set(first, { opacity: 1, clipPath: slice.clipPath, x: slice.x * offset }, slice.at * gap);
          // The second copy runs the burst backwards, just before the next one starts.
          tl.set(second, { opacity: 1, clipPath: slice.clipPath, x: slice.x * offset }, gap * (1 - slice.at - 0.02));
        }
        return tl.set(first, { opacity: 0 }, 0.08 * gap).set(second, { opacity: 0 }, gap);
      }}
      {...props}
    >
      <span className="inline-grid">
        <span className="[grid-area:1/1]">{children}</span>
        <span data-text-glitch="" className={cn(sliced, "text-primary")}>
          {children}
        </span>
        <span data-text-glitch="" className={cn(sliced, "text-muted-foreground")}>
          {children}
        </span>
      </span>
    </TextLooping>
  );
}
