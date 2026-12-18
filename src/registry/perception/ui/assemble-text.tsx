"use client";

import { useRef, type ComponentProps, type ElementType } from "react";
import { gsap, SplitText, TextCopy, useGSAP } from "@/registry/perception/lib/text-motion";

export interface AssembleTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /** Pixels across the letters scatter from their places, from 10 to 200. Down, they scatter half as far. @defaultValue 80 */
  scatter?: number;
  /** Most degrees a scattered letter is turned, from 0 to 180. @defaultValue 40 */
  turn?: number;
  /** Milliseconds the letters take to catch up with the scrollbar, from 0 (exactly with it) to 2000. @defaultValue 600 */
  smoothing?: number;
  /** The text. */
  children: string;
}

export const ASSEMBLE_TEXT_DEFAULTS = { scatter: 80, turn: 40, smoothing: 600 } as const;

type AssembleTextProps = AssembleTextOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * Text whose letters drift in from scattered places and settle as it scrolls up the page, and
 * scatter again as it scrolls back. Under reduced motion and before JavaScript it's whole.
 */
export function AssembleText({
  as: Comp = "span",
  scatter = ASSEMBLE_TEXT_DEFAULTS.scatter,
  turn = ASSEMBLE_TEXT_DEFAULTS.turn,
  smoothing = ASSEMBLE_TEXT_DEFAULTS.smoothing,
  children,
  ...props
}: AssembleTextProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const copy = ref.current!.querySelector<HTMLElement>("[data-slot=text-copy]")!;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const { chars } = SplitText.create(copy, { type: "words,chars", aria: "none" });
        gsap.from(chars, {
          x: () => gsap.utils.random(-scatter, scatter),
          y: () => gsap.utils.random(-scatter / 2, scatter / 2),
          rotation: () => gsap.utils.random(-turn, turn),
          autoAlpha: 0,
          ease: "none",
          stagger: { each: 0.02, from: "random" },
          scrollTrigger: { trigger: copy, start: "top 95%", end: "top 45%", scrub: smoothing / 1000 || true },
        });
      });
    },
    { scope: ref, dependencies: [children, scatter, turn, smoothing], revertOnUpdate: true },
  );

  return (
    <Comp key={children} ref={ref} data-slot="assemble-text" {...props}>
      {/* Split letters can't kern, so the text doesn't either, and nothing jumps as it splits. */}
      <TextCopy spoken={children} className="[font-kerning:none]">
        {children}
      </TextCopy>
    </Comp>
  );
}
