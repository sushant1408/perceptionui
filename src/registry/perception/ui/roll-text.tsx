"use client";

import { useRef, type ComponentProps, type ElementType } from "react";
import { gsap, SplitText, TextCopy, toEase, useGSAP } from "@/registry/perception/lib/text-motion";

export interface RollTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /** Milliseconds each letter takes to roll, from 50 to 1200. @defaultValue 500 */
  duration?: number;
  /** Milliseconds between one letter and the next, from 0 to 60. @defaultValue 14 */
  stagger?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "power3.inOut" */
  easing?: string;
  /** The text. */
  children: string;
}

export const ROLL_TEXT_DEFAULTS = { duration: 500, stagger: 14, easing: "power3.inOut" } as const;

type RollTextProps = RollTextOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * Text whose letters roll over to a twin when the pointer arrives, and back when it leaves. It
 * answers a mouse or a pen; on touch and under reduced motion it's plain text.
 */
export function RollText({ as: Comp = "span", duration = ROLL_TEXT_DEFAULTS.duration, stagger = ROLL_TEXT_DEFAULTS.stagger, easing = ROLL_TEXT_DEFAULTS.easing, children, ...props }: RollTextProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current!;
      const copy = el.querySelector<HTMLElement>("[data-slot=text-copy]")!;
      gsap.matchMedia().add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        // Split only while the pointer is over it, so at rest it's the page's own text.
        let split: SplitText | null = null;
        let rolling: gsap.core.Tween | null = null;
        let over = false;
        const letters = () => (split?.chars ?? []) as HTMLElement[];
        const unsplit = () => {
          // Killed by handle: killTweensOf misses a roll that hasn't drawn its first frame.
          rolling?.kill();
          split?.revert();
          split = null;
        };
        const roll = (up: boolean) =>
          (rolling = gsap.to(letters(), {
            y: (_: number, letter: HTMLElement) => (up ? -letter.offsetHeight : 0),
            duration: duration / 1000,
            stagger: stagger / 1000,
            ease: toEase(easing),
            overwrite: true,
            onComplete: () => {
              if (!up && !over) unsplit();
            },
          }));
        const enter = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          over = true;
          if (!split) {
            split = SplitText.create(copy, { type: "words,chars", mask: "chars", aria: "none" });
            for (const letter of letters()) {
              letter.setAttribute("data-text-part", "");
              // The twin is the letter's own shadow, one line below, hidden by the mask until it rolls up.
              letter.style.textShadow = `0 ${letter.offsetHeight}px currentColor`;
            }
          }
          roll(true);
        };
        const leave = () => {
          over = false;
          if (split) roll(false);
        };
        el.addEventListener("pointerenter", enter);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointerenter", enter);
          el.removeEventListener("pointerleave", leave);
          unsplit();
        };
      });
    },
    { scope: ref, dependencies: [children, duration, stagger, easing], revertOnUpdate: true },
  );

  return (
    <Comp key={children} ref={ref} data-slot="roll-text" {...props}>
      {/* Split letters can't kern, so the text doesn't either, and nothing jumps as it splits. */}
      <TextCopy spoken={children} className="[font-kerning:none]">
        {children}
      </TextCopy>
    </Comp>
  );
}
