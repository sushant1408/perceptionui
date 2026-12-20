"use client";

import { useRef, type ComponentProps, type ElementType } from "react";
import { gsap, SplitText, TextCopy, useGSAP } from "@/registry/perception/lib/text-motion";

type Point = { x: number; y: number };

/** Sets up the letters once they're split, and answers the pointer over them. */
export type PointerSetup = (letters: HTMLElement[]) => {
  /** The pointer, and the center of each letter, in viewport pixels. */
  move: (pointer: Point, centers: Point[]) => void;
  leave: () => void;
};

export interface PointerLettersProps extends Omit<ComponentProps<"span">, "children"> {
  as?: ElementType;
  /** The `data-slot` of the component built on it. */
  slot: string;
  children: string;
  setup: PointerSetup;
  /** A change sets the letters up again. */
  settings: unknown;
}

/**
 * The shell every pointer text runs in. It splits the text into letters for a mouse or a pen and
 * hands each move to `setup`. On a touch screen and under reduced motion the text stays whole.
 */
export function PointerLetters({ as: Comp = "span", slot, children, setup, settings, ...props }: PointerLettersProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current!;
      const copy = el.querySelector<HTMLElement>("[data-slot=text-copy]")!;
      // A mouse or pen with motion allowed. On a touch screen there's no pointer to follow, so it stays whole.
      gsap.matchMedia().add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        const letters = SplitText.create(copy, { type: "words,chars", aria: "none" }).chars as HTMLElement[];
        for (const letter of letters) letter.setAttribute("data-text-part", "");
        const answer = setup(letters);

        let centers: Point[] = [];
        let over = false;
        let last: Point | null = null;
        let measuredAt = "";
        // Letters are measured on entry, on scroll, and whenever the text's own box has moved, as
        // in a container that is still animating in; not on every move.
        const boxKey = () => {
          const box = el.getBoundingClientRect();
          return `${box.left},${box.top},${box.width},${box.height}`;
        };
        // Each letter's transform is lifted for the reading, so a pushed or magnified letter is
        // measured where it rests; nothing paints in between.
        const measure = () => {
          measuredAt = boxKey();
          const transforms = letters.map((letter) => letter.style.transform);
          for (const letter of letters) letter.style.transform = "none";
          centers = letters.map((letter) => {
            const box = letter.getBoundingClientRect();
            return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
          });
          letters.forEach((letter, i) => (letter.style.transform = transforms[i]));
        };
        const remeasure = () => {
          measure();
          if (last) answer.move(last, centers);
        };
        const move = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          // A pointer can already be over the text when it loads, with no enter event, so the
          // first move starts it too.
          if (!over) {
            over = true;
            measure();
            window.addEventListener("scroll", remeasure, { passive: true });
          } else if (boxKey() !== measuredAt) measure();
          last = { x: event.clientX, y: event.clientY };
          answer.move(last, centers);
        };
        const leave = () => {
          over = false;
          last = null;
          window.removeEventListener("scroll", remeasure);
          answer.leave();
        };

        el.addEventListener("pointerenter", move);
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointerenter", move);
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
          window.removeEventListener("scroll", remeasure);
        };
      });
    },
    { scope: ref, dependencies: [children, JSON.stringify(settings)], revertOnUpdate: true },
  );

  return (
    <Comp key={children} ref={ref} data-slot={slot} {...props}>
      {/* Split letters can't kern, so the text doesn't either, and nothing jumps as it splits. */}
      <TextCopy spoken={children} className="[font-kerning:none]">
        {children}
      </TextCopy>
    </Comp>
  );
}

/**
 * One quickTo per letter and property, keeping each letter's targets so a pointer that doesn't
 * change a target doesn't restart its tween. Back at rest, a letter's inline style for those
 * properties goes, so classes on the text apply whenever the pointer is away.
 */
export function letterMovers(letters: HTMLElement[], props: string[], resting: number[], vars: gsap.TweenVars, clearProps: string) {
  return letters.map((letter) => {
    const targets = [...resting];
    const clear = () => {
      if (targets.every((target, k) => target === resting[k]) && !gsap.isTweening(letter)) gsap.set(letter, { clearProps });
    };
    const movers = props.map((prop) => gsap.quickTo(letter, prop, { ...vars, onComplete: clear }));
    return (next: number[]) =>
      next.forEach((value, k) => {
        if (value === targets[k]) return;
        targets[k] = value;
        movers[k](value);
      });
  });
}
