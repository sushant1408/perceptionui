"use client";

import { useRef, type ComponentProps, type CSSProperties, type ElementType } from "react";
import { gsap, TextCopy, useGSAP } from "@/registry/perception/lib/text-motion";

export interface CastTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /** Pixels the shadow falls from the text at most, from 4 to 60. @defaultValue 18 */
  distance?: number;
  /** Pixels of blur on the shadow, from 0 to 40. @defaultValue 14 */
  blur?: number;
  /** How dark the shadow is, in percent of the text's color, from 5 to 60. @defaultValue 28 */
  strength?: number;
  /** The text. */
  children: string;
}

export const CAST_TEXT_DEFAULTS = { distance: 18, blur: 14, strength: 28 } as const;

type CastTextProps = CastTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** A mouse or pen, with motion allowed. Anywhere else the shadow rests below the text. */
const CASTS = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * Text that casts a soft shadow away from the pointer, as if the pointer were a light. It answers a
 * mouse or a pen; elsewhere the shadow rests just below the text.
 */
export function CastText({
  as: Comp = "span",
  distance = CAST_TEXT_DEFAULTS.distance,
  blur = CAST_TEXT_DEFAULTS.blur,
  strength = CAST_TEXT_DEFAULTS.strength,
  children,
  style,
  ...props
}: CastTextProps) {
  const ref = useRef<HTMLElement>(null);
  const rest = distance * 0.4;

  useGSAP(
    () => {
      const el = ref.current!;
      gsap.matchMedia().add(CASTS, () => {
        const toX = gsap.quickTo(el, "--text-cx", { duration: 0.6, ease: "power3" });
        const toY = gsap.quickTo(el, "--text-cy", { duration: 0.6, ease: "power3" });
        const move = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          const box = el.getBoundingClientRect();
          const dx = box.left + box.width / 2 - event.clientX;
          const dy = box.top + box.height / 2 - event.clientY;
          const length = Math.hypot(dx, dy) || 1;
          // The light pulls the shadow out to full length from 200px away.
          const reach = distance * Math.min(1, length / 200);
          toX((dx / length) * reach);
          toY((dy / length) * reach);
        };
        const leave = () => {
          toX(0);
          toY(rest);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
          // Reverting the movers strips the variables, which would leave no shadow, so it rests again.
          // The rest is read from the element, which React has already given a new distance's value.
          gsap.set(el, { "--text-cx": 0, "--text-cy": Number(el.dataset.textRest) });
        };
      });
    },
    { scope: ref, dependencies: [children, distance], revertOnUpdate: true },
  );

  // Mixed from the text's own color, so it follows a theme switch at once.
  const shade = `color-mix(in oklch, currentColor ${strength}%, transparent)`;
  const shadow = `calc(var(--text-cx) * 1px) calc(var(--text-cy) * 1px) ${blur}px ${shade}, calc(var(--text-cx) * 0.35px) calc(var(--text-cy) * 0.35px) ${blur / 3}px ${shade}`;
  return (
    <Comp key={children} ref={ref} data-slot="cast-text" data-text-rest={rest} style={{ "--text-cx": 0, "--text-cy": rest, textShadow: shadow, ...style } as CSSProperties} {...props}>
      <TextCopy spoken={children}>{children}</TextCopy>
    </Comp>
  );
}
