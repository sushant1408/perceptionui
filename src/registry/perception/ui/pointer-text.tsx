"use client";

import { useRef, type ComponentProps, type ElementType } from "react";
import { bounceEase, gsap, SplitText, useGSAP } from "@/registry/perception/lib/text-motion";
import { cn } from "@/registry/perception/lib/utils";

export interface PointerTextOwnProps {
  /**
   * How the letters answer the pointer. `weight` thins the letters near it, which needs a variable
   * font with a weight axis; `repel` pushes them away and lets them spring back.
   * @remarks `"weight" | "repel"`
   * @defaultValue "weight"
   */
  effect?: "weight" | "repel";
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /** Pixels from the pointer that letters still feel it. 140 for weight, 110 for repel. */
  reach?: number;
  /** The weight of the letter right under the pointer. Weight only. @defaultValue 100 */
  nearWeight?: number;
  /**
   * The weight of letters out of reach. Weight only. Without it, the text is `font-semibold` (600),
   * and a weight class on PointerText, like `font-black`, replaces that.
   */
  restWeight?: number;
  /** Pixels the nearest letter is pushed. Repel only. @defaultValue 18 */
  push?: number;
  /** Milliseconds a letter takes to reach where the pointer sends it. 250 for weight, 450 for repel. */
  duration?: number;
  /** How far a letter overshoots, from 0 (none) to 1. 0 for weight, 0.4 for repel. */
  bounce?: number;
  /** The text. */
  children: string;
}

/** Each effect's settings, as tuned in the prototype. */
export const POINTER_TEXT_DEFAULTS = {
  weight: { reach: 140, nearWeight: 100, restWeight: 600, duration: 250, bounce: 0 },
  repel: { reach: 110, push: 18, duration: 450, bounce: 0.4 },
};

type PointerTextProps = PointerTextOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * Text whose letters answer the mouse: they thin out or get pushed aside as it passes. Touch does
 * nothing, and it's off under reduced motion. Screen readers hear the text once.
 */
export function PointerText({
  effect = "weight",
  as: Comp = "span",
  reach = POINTER_TEXT_DEFAULTS[effect].reach,
  nearWeight = POINTER_TEXT_DEFAULTS.weight.nearWeight,
  restWeight,
  push = POINTER_TEXT_DEFAULTS.repel.push,
  duration = POINTER_TEXT_DEFAULTS[effect].duration,
  bounce = POINTER_TEXT_DEFAULTS[effect].bounce,
  children,
  className,
  style,
  ...props
}: PointerTextProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current!;
      const copy = el.querySelector<HTMLElement>("[data-slot=text-copy]")!;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const letters = SplitText.create(copy, { type: "words,chars", aria: "none" }).chars as HTMLElement[];
        for (const letter of letters) letter.setAttribute("data-text-part", "");
        // Read once here, where the text's classes already apply, so letters still settling keep
        // going when the pointer comes straight back.
        const rest = restWeight ?? (Number.parseFloat(getComputedStyle(el).fontWeight) || 400);
        const at = { duration: duration / 1000, ease: bounceEase(bounce) };
        const props = effect === "weight" ? ["fontWeight"] : ["x", "y"];
        const resting = effect === "weight" ? [rest] : [0, 0];

        // One quickTo per letter and property. A letter is styled while it moves; back at rest its
        // inline style goes, so classes on the text apply whenever the pointer is away.
        const letterState = letters.map((letter) => {
          const targets = [...resting];
          const clear = () => {
            if (targets.every((target, k) => target === resting[k]) && !gsap.isTweening(letter))
              gsap.set(letter, { clearProps: effect === "weight" ? "fontWeight" : "transform" });
          };
          const movers = props.map((prop) => gsap.quickTo(letter, prop, { ...at, onComplete: clear }));
          return {
            to: (next: number[]) =>
              next.forEach((value, k) => {
                if (value === targets[k]) return;
                targets[k] = value;
                movers[k](value);
              }),
          };
        });

        let centers: { x: number; y: number }[] = [];
        let over = false;
        // Measured on entry and on scroll while the pointer is over the text, not on every move.
        const measure = () => {
          centers = letters.map((letter) => {
            const box = letter.getBoundingClientRect();
            return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
          });
        };
        const aim = (pointer: { x: number; y: number } | null) =>
          letterState.forEach((letter, i) => {
            if (!pointer) return letter.to(resting);
            const dx = centers[i].x - pointer.x;
            const dy = centers[i].y - pointer.y;
            const distance = Math.hypot(dx, dy);
            const t = Math.max(0, 1 - distance / reach);
            if (effect === "weight") return letter.to([Math.round(rest + (nearWeight - rest) * t * t * (3 - 2 * t))]);
            if (t === 0 || distance === 0) return letter.to(resting);
            const shift = push * t * t;
            letter.to([(dx / distance) * shift, (dy / distance) * shift]);
          });
        let last: { x: number; y: number } | null = null;
        const remeasure = () => {
          measure();
          aim(last);
        };
        const move = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          // A pointer can already be over the text when it loads, with no enter event, so the
          // first move starts it too.
          if (!over) {
            over = true;
            measure();
            window.addEventListener("scroll", remeasure, { passive: true });
          }
          last = { x: event.clientX, y: event.clientY };
          aim(last);
        };
        const leave = () => {
          over = false;
          last = null;
          window.removeEventListener("scroll", remeasure);
          aim(null);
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
    { scope: ref, dependencies: [effect, reach, nearWeight, restWeight, push, duration, bounce, children], revertOnUpdate: true },
  );

  return (
    <Comp
      key={children}
      ref={ref}
      data-slot="pointer-text"
      data-effect={effect}
      className={cn(effect === "weight" && restWeight === undefined && "font-semibold", className)}
      style={effect === "weight" && restWeight !== undefined ? { fontWeight: restWeight, ...style } : style}
      {...props}
    >
      <span className="sr-only">{children}</span>
      {/* Split letters can't kern, so the text doesn't either, and nothing jumps as it splits. */}
      <span aria-hidden="true" data-slot="text-copy" className="[font-kerning:none]">
        {children}
      </span>
    </Comp>
  );
}
