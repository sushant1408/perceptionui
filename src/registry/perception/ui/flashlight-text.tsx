"use client";

import { useRef, type ComponentProps, type CSSProperties, type ElementType } from "react";
import { gsap, TextCopy, useGSAP } from "@/registry/perception/lib/text-motion";
import { cn } from "@/registry/perception/lib/utils";

export interface FlashlightTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /** Pixels from the pointer to the light's edge, from 40 to 300. @defaultValue 110 */
  radius?: number;
  /** How gradually the light's edge fades, in percent of its radius, from 0 (a hard edge) to 100. @defaultValue 55 */
  softness?: number;
  /**
   * Opacity of the text outside the light, from 0 to 0.6. Keep it on display-size text: dimmed this
   * far, body text is hard to read until the light finds it.
   * @defaultValue 0.18
   */
  dim?: number;
  /** The text. */
  children: string;
}

export const FLASHLIGHT_TEXT_DEFAULTS = { radius: 110, softness: 55, dim: 0.18 } as const;

type FlashlightTextProps = FlashlightTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** A mouse or pen, with motion allowed. Anywhere else the text stays fully lit. */
const SHINES = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * Dim text, lit wherever the pointer shines. It answers a mouse or a pen; on touch, under reduced
 * motion and before JavaScript it's fully lit.
 */
export function FlashlightText({
  as: Comp = "span",
  radius = FLASHLIGHT_TEXT_DEFAULTS.radius,
  softness = FLASHLIGHT_TEXT_DEFAULTS.softness,
  dim = FLASHLIGHT_TEXT_DEFAULTS.dim,
  children,
  className,
  ...props
}: FlashlightTextProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current!;
      gsap.matchMedia().add(SHINES, () => {
        const at = (event: PointerEvent) => {
          const box = el.getBoundingClientRect();
          return [event.clientX - box.left, event.clientY - box.top];
        };
        // The lights go down from the middle, unless the pointer is already there.
        gsap.set(el, { "--text-x": `${el.offsetWidth / 2}px`, "--text-y": `${el.offsetHeight / 2}px` });
        if (!el.matches(":hover")) gsap.to(el, { "--text-light": "0px", duration: 0.6, ease: "power3.out" });
        const toX = gsap.quickTo(el, "--text-x", { duration: 0.4, ease: "power3" });
        const toY = gsap.quickTo(el, "--text-y", { duration: 0.4, ease: "power3" });
        const move = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          const [x, y] = at(event);
          toX(x);
          toY(y);
        };
        const enter = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          const [x, y] = at(event);
          gsap.set(el, { "--text-x": `${x}px`, "--text-y": `${y}px` });
          gsap.to(el, { "--text-light": `${radius}px`, duration: 0.5, ease: "power3.out", overwrite: "auto" });
        };
        const leave = () => gsap.to(el, { "--text-light": "0px", duration: 0.6, ease: "power3.out", overwrite: "auto" });
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerenter", enter);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerenter", enter);
          el.removeEventListener("pointerleave", leave);
        };
      });
    },
    { scope: ref, dependencies: [children, radius], revertOnUpdate: true },
  );

  const mask = `radial-gradient(circle var(--text-light) at var(--text-x) var(--text-y), #000 ${100 - softness}%, transparent)`;
  return (
    <Comp key={children} ref={ref} data-slot="flashlight-text" className={cn("inline-block [--text-light:200vmax] [--text-x:50%] [--text-y:50%]", className)} {...props}>
      <TextCopy spoken={children} className="inline-grid">
        <span data-text-base="" className="[grid-area:1/1]" style={{ opacity: dim }}>
          {children}
        </span>
        <span data-text-lit="" aria-hidden="true" className="pointer-events-none [grid-area:1/1] select-none" style={{ maskImage: mask, WebkitMaskImage: mask } as CSSProperties}>
          {children}
        </span>
      </TextCopy>
    </Comp>
  );
}
