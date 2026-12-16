"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { type PointerEvent, useRef } from "react";

const WORD = "perceptionui";

export const REST_WEIGHT = 600;
export const THINNEST_WEIGHT = 100;

/**
 * The weight a letter takes with the pointer `distance` px from its center: the thinnest right under
 * it, easing back to the rest weight over about one and a half letters on each side.
 */
export function weightAt(distance: number, letterWidth: number): number {
  const d = distance / Math.max(80, letterWidth * 1.4);
  return Math.round(REST_WEIGHT - (REST_WEIGHT - THINNEST_WEIGHT) * Math.exp(-d * d));
}

/** The letter's color at a weight: the brand green bleeds in as it thins, all of it at the thinnest. */
export function colorAt(weight: number): string {
  const share = Math.round(((REST_WEIGHT - weight) / (REST_WEIGHT - THINNEST_WEIGHT)) * 100);
  return `color-mix(in oklch, var(--color-brand) ${Math.min(100, Math.max(0, share))}%, var(--color-foreground))`;
}

// Soft enough to read as the letters breathing, firm enough to follow a quick sweep.
const SPRING = { stiffness: 220, damping: 28, mass: 0.6 };

function Letter({ letter, pointer }: { letter: string; pointer: MotionValue<number> }) {
  const box = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const target = useTransform(pointer, (x) => {
    const el = box.current;
    if (!el || !Number.isFinite(x)) return REST_WEIGHT;
    const rect = el.getBoundingClientRect();
    return weightAt(Math.abs(x - (rect.left + rect.width / 2)), rect.width);
  });
  const sprung = useSpring(target, SPRING);
  const weight = reduce ? target : sprung;
  // Driven by the same spring, so color and weight always move together.
  const color = useTransform(weight, colorAt);

  return (
    // The invisible copy at the rest weight holds the box, so a thinner letter never pulls its neighbors in.
    <span ref={box} data-slot="wordmark-letter" className="grid justify-items-center">
      <span className="invisible [grid-area:1/1]">{letter}</span>
      <motion.span className="[grid-area:1/1]" style={{ fontWeight: weight, color }}>
        {letter}
      </motion.span>
    </span>
  );
}

/** The name, set as wide as the page. Letters near the pointer thin out to the lightest weight and take the brand color, then spring back. */
export function Wordmark() {
  const pointer = useMotionValue(Number.NaN);

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") pointer.set(event.clientX);
  };

  return (
    <div
      onPointerMove={onMove}
      onPointerLeave={() => pointer.set(Number.NaN)}
      aria-hidden="true"
      className="mx-auto w-full max-w-6xl overflow-hidden px-6 pt-4 select-none"
    >
      <div className="flex justify-between text-[min(15.5vw,11rem)] leading-[0.78] font-semibold tracking-[-0.06em]">
        {[...WORD].map((letter, i) => (
          <Letter key={i} letter={letter} pointer={pointer} />
        ))}
      </div>
    </div>
  );
}
