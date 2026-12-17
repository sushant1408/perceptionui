"use client";

import { useEffect, useRef, type ComponentProps, type CSSProperties, type ElementType } from "react";
import { splitText, Spoken, useReducedMotion } from "@/registry/perception/lib/text-motion";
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
  /** The weight of letters out of reach. Weight only. @defaultValue 600 */
  restWeight?: number;
  /** Pixels the nearest letter is pushed. Repel only. @defaultValue 18 */
  push?: number;
  /** Milliseconds a letter takes to spring back. Repel only. @defaultValue 450 */
  settle?: number;
  /** The text. */
  children: string;
}

/** Each effect's settings, as tuned in the prototype. */
export const POINTER_TEXT_DEFAULTS = {
  weight: { reach: 140, nearWeight: 100, restWeight: 600 },
  repel: { reach: 110, push: 18, settle: 450 },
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
  restWeight = POINTER_TEXT_DEFAULTS.weight.restWeight,
  push = POINTER_TEXT_DEFAULTS.repel.push,
  settle = POINTER_TEXT_DEFAULTS.repel.settle,
  children,
  className,
  style,
  ...props
}: PointerTextProps) {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
    const letters = [...el.querySelectorAll<HTMLElement>("[data-text-part]")];
    let centers: { x: number; y: number }[] = [];
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;

    // Measured on entry and on scroll, not on every move, so moving costs no layout reads.
    const measure = () => {
      centers = letters.map((letter) => {
        const box = letter.getBoundingClientRect();
        return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      });
    };
    const reset = () =>
      letters.forEach((letter) => {
        letter.style.fontWeight = "";
        letter.style.translate = "";
      });
    const draw = () => {
      frame = 0;
      if (!pointer) return reset();
      const { x, y } = pointer;
      letters.forEach((letter, i) => {
        const dx = centers[i].x - x;
        const dy = centers[i].y - y;
        const distance = Math.hypot(dx, dy);
        const t = Math.max(0, 1 - distance / reach);
        if (effect === "weight") {
          const eased = t * t * (3 - 2 * t);
          letter.style.fontWeight = String(Math.round(restWeight + (nearWeight - restWeight) * eased));
        } else if (t === 0 || distance === 0) {
          letter.style.translate = "";
        } else {
          const shift = push * t * t;
          letter.style.translate = `${((dx / distance) * shift).toFixed(1)}px ${((dy / distance) * shift).toFixed(1)}px`;
        }
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer = { x: event.clientX, y: event.clientY };
      schedule();
    };
    const enter = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      measure();
      move(event);
    };
    const leave = () => {
      pointer = null;
      schedule();
    };

    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    window.addEventListener("scroll", measure, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", measure);
      reset();
    };
  }, [still, effect, reach, nearWeight, restWeight, push, children]);

  return (
    <Comp
      ref={ref}
      data-slot="pointer-text"
      data-effect={effect}
      className={cn(className)}
      style={{ ...(effect === "weight" ? { fontWeight: restWeight } : { "--text-settle": `${settle}ms` }), ...style } as CSSProperties}
      {...props}
    >
      <Spoken text={children}>
        {splitText(children).map((token, k) =>
          token.kind === "space" ? (
            " "
          ) : (
            <span key={k} className="inline-block whitespace-nowrap">
              {token.graphemes.map((g) => (
                <span
                  key={g.index}
                  data-text-part=""
                  className={cn(
                    "inline-block whitespace-pre",
                    effect === "repel" && "transition-[translate] duration-(--text-settle) ease-[cubic-bezier(0.34,1.56,0.64,1)]",
                  )}
                >
                  {g.text}
                </span>
              ))}
            </span>
          ),
        )}
      </Spoken>
    </Comp>
  );
}
