"use client";

import { animate, motionValue, type AnimationPlaybackControls } from "motion/react";
import { useEffect, useRef, type ComponentProps, type ElementType } from "react";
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
  /**
   * The weight of letters out of reach. Weight only. Without it, the text is `font-semibold` (600),
   * and a weight class on PointerText, like `font-black`, replaces that.
   */
  restWeight?: number;
  /** Pixels the nearest letter is pushed. Repel only. @defaultValue 18 */
  push?: number;
  /** Milliseconds a letter's spring takes to settle. 250 for weight, 450 for repel. */
  duration?: number;
  /** How far a letter's spring overshoots, from 0 (none) to 1. 0 for weight, 0.4 for repel. */
  bounce?: number;
  /** The text. */
  children: string;
}

/** Each effect's settings, as tuned in the prototype. */
export const POINTER_TEXT_DEFAULTS = {
  weight: { reach: 140, nearWeight: 100, restWeight: 600, duration: 250, bounce: 0 },
  repel: { reach: 110, push: 18, duration: 450, bounce: 0.4 },
};

/** A spring toward a target that can change mid-flight; each new target keeps the current velocity. */
type Spring = { to: (target: number) => void; jump: (value: number) => void; stop: () => void };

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
  const still = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
    const letters = [...el.querySelectorAll<HTMLElement>("[data-text-part]")];
    const options = { visualDuration: duration / 1000, bounce };
    let centers: { x: number; y: number }[] = [];
    // The rest weight is read once here, where the text's classes already apply, so springs that
    // are still settling keep going when the pointer comes straight back.
    const restOf = () => restWeight ?? (Number.parseFloat(getComputedStyle(el).fontWeight) || 400);
    let rest = restOf();
    let pointer: { x: number; y: number } | null = null;
    let over = false;
    let frame = 0;

    const spring = (start: number, write: (value: number, target: number) => void): Spring => {
      const value = motionValue(start);
      let target = start;
      let controls: AnimationPlaybackControls | undefined;
      const unsubscribe = value.on("change", (latest) => write(latest, target));
      return {
        to: (next) => {
          if (next === target) return;
          target = next;
          controls = animate(value, next, { type: "spring", ...options, onComplete: () => write(next, target) });
        },
        jump: (next) => {
          controls?.stop();
          target = next;
          value.jump(next);
        },
        stop: () => {
          controls?.stop();
          unsubscribe();
        },
      };
    };

    // One spring per letter and axis. A letter writes its style while it moves and clears it once
    // it's back at rest, so classes on the text apply whenever the pointer is away.
    const springs = letters.map((letter) => {
      if (effect === "weight") {
        return [
          spring(rest, (value, target) => {
            const atRest = target === rest && Math.round(value) === Math.round(rest);
            letter.style.fontWeight = atRest ? "" : String(Math.round(value));
          }),
        ];
      }
      const offset = [0, 0];
      const write = (axis: number) => (value: number) => {
        offset[axis] = value;
        const [x, y] = offset;
        letter.style.translate = Math.abs(x) < 0.05 && Math.abs(y) < 0.05 ? "" : `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      };
      return [spring(0, write(0)), spring(0, write(1))];
    });

    // Measured on entry and on scroll while the pointer is over the text, not on every move.
    const measure = () => {
      centers = letters.map((letter) => {
        const box = letter.getBoundingClientRect();
        return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      });
    };
    const remeasure = () => {
      measure();
      schedule();
    };
    const draw = () => {
      frame = 0;
      letters.forEach((_, i) => {
        const [first, second] = springs[i];
        if (!pointer) {
          first.to(effect === "weight" ? rest : 0);
          second?.to(0);
          return;
        }
        const dx = centers[i].x - pointer.x;
        const dy = centers[i].y - pointer.y;
        const distance = Math.hypot(dx, dy);
        const t = Math.max(0, 1 - distance / reach);
        if (effect === "weight") {
          const eased = t * t * (3 - 2 * t);
          first.to(rest + (nearWeight - rest) * eased);
        } else if (t === 0 || distance === 0) {
          first.to(0);
          second.to(0);
        } else {
          const shift = push * t * t;
          first.to((dx / distance) * shift);
          second.to((dy / distance) * shift);
        }
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    // A pointer can already be over the text when it loads, with no enter event to start it, so
    // the first move starts it too.
    const start = () => {
      over = true;
      const next = restOf();
      if (next !== rest && effect === "weight") for (const [weight] of springs) weight.jump(next);
      rest = next;
      measure();
      window.addEventListener("scroll", remeasure, { passive: true });
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      if (!over) start();
      pointer = { x: event.clientX, y: event.clientY };
      schedule();
    };
    const leave = () => {
      over = false;
      pointer = null;
      window.removeEventListener("scroll", remeasure);
      schedule();
    };

    el.addEventListener("pointerenter", move);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerenter", move);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", remeasure);
      for (const axes of springs) for (const spring of axes) spring.stop();
      letters.forEach((letter) => {
        letter.style.fontWeight = "";
        letter.style.translate = "";
      });
    };
  }, [still, effect, reach, nearWeight, restWeight, push, duration, bounce, children]);

  return (
    <Comp
      ref={ref}
      data-slot="pointer-text"
      data-effect={effect}
      className={cn(effect === "weight" && restWeight === undefined && "font-semibold", className)}
      style={effect === "weight" && restWeight !== undefined ? { fontWeight: restWeight, ...style } : style}
      {...props}
    >
      <Spoken text={children}>
        {splitText(children).map((token, k) =>
          token.kind === "space" ? (
            " "
          ) : (
            <span key={k} className="inline-block whitespace-nowrap">
              {token.graphemes.map((g) => (
                <span key={g.index} data-text-part="" className="inline-block whitespace-pre">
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
