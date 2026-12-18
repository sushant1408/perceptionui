"use client";

import type { ComponentProps, CSSProperties, ElementType, ReactNode } from "react";
import { TextLooping } from "@/registry/perception/lib/text-looping";
import { gsap } from "@/registry/perception/lib/text-motion";

export interface CircleTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /** Stops the loop. Wire it to a pause control when the loop sits beside text people read. @defaultValue false */
  paused?: boolean;
  /** Pixels from the center to the letters. @defaultValue 72 */
  radius?: number;
  /** Milliseconds for one full turn. @defaultValue 16000 */
  turn?: number;
  /** Pixel size of the letters. @defaultValue 12 */
  size?: number;
  /**
   * Which way the ring turns.
   * @remarks `"clockwise" | "counterclockwise"`
   * @defaultValue "clockwise"
   */
  direction?: "clockwise" | "counterclockwise";
  /** What sits in the middle of the ring, such as an icon or a link. */
  center?: ReactNode;
  /** The text. Keep it under about 40 characters, or the letters crowd. */
  children: string;
}

export const CIRCLE_TEXT_DEFAULTS = { radius: 72, turn: 16000, size: 12, direction: "clockwise" } as const;

const graphemes = (text: string) => [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(text)].map((g) => g.segment);

type CircleTextProps = CircleTextOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * Text set around a slowly turning ring, with `center` in the middle. It stops while hovered,
 * off-screen or `paused`, and holds still under reduced motion.
 */
export function CircleText({
  radius = CIRCLE_TEXT_DEFAULTS.radius,
  turn = CIRCLE_TEXT_DEFAULTS.turn,
  size = CIRCLE_TEXT_DEFAULTS.size,
  direction = CIRCLE_TEXT_DEFAULTS.direction,
  center,
  children,
  style,
  ...props
}: CircleTextProps) {
  const ring = graphemes(`${children} · `);
  return (
    <TextLooping
      slot="circle-text"
      text={children}
      spoken={children}
      beside={center}
      settings={{ turn, direction }}
      style={{ "--text-radius": `${radius}px`, "--text-size": `${size}px`, ...style } as CSSProperties}
      build={(copy) =>
        gsap.timeline({ repeat: -1 }).to(copy.querySelector("[data-text-ring]"), { rotation: direction === "clockwise" ? 360 : -360, duration: turn / 1000, ease: "none" })
      }
      {...props}
    >
      <span className="relative inline-grid place-items-center align-middle">
        <span
          data-text-ring=""
          className="relative block size-[calc(var(--text-radius)*2)] font-mono text-(length:--text-size) leading-none font-medium tracking-normal"
        >
          {ring.map((letter, i) => (
            <span
              key={i}
              data-text-part=""
              className="absolute top-0 left-1/2 h-(--text-radius) origin-bottom [rotate:var(--text-a)] [translate:-50%_0] whitespace-pre"
              style={{ "--text-a": `${Math.round(((i * 360) / ring.length) * 1000) / 1000}deg` } as CSSProperties}
            >
              {letter}
            </span>
          ))}
        </span>
      </span>
    </TextLooping>
  );
}
