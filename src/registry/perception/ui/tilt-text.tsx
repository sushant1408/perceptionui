"use client";

import { useRef, type ComponentProps, type CSSProperties, type ElementType } from "react";
import { gsap, TextCopy, useGSAP } from "@/registry/perception/lib/text-motion";
import { cn } from "@/registry/perception/lib/utils";

export interface TiltTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /** Degrees the line tilts at the edge of the text, from 2 to 30. @defaultValue 14 */
  tilt?: number;
  /** Pixels the colored layer sits behind the text, from 0 to 120. @defaultValue 40 */
  depth?: number;
  /** The colored layer's color: any CSS color. Pass your brand color. @defaultValue "var(--primary)" */
  color?: string;
  /** The text. */
  children: string;
}

export const TILT_TEXT_DEFAULTS = { tilt: 14, depth: 40, color: "var(--primary)" } as const;

type TiltTextProps = TiltTextOwnProps & Omit<ComponentProps<"span">, "children" | "color">;

/** A mouse or pen, with motion allowed. Anywhere else the text stays flat. */
const TILTS = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * Text that tilts toward the pointer, with a colored layer behind it for depth. It answers a mouse
 * or a pen; on touch, under reduced motion and before JavaScript it's flat.
 */
export function TiltText({
  as: Comp = "span",
  tilt = TILT_TEXT_DEFAULTS.tilt,
  depth = TILT_TEXT_DEFAULTS.depth,
  color = TILT_TEXT_DEFAULTS.color,
  children,
  className,
  style,
  ...props
}: TiltTextProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current!;
      const face = el.querySelector<HTMLElement>("[data-text-face]")!;
      gsap.matchMedia().add(TILTS, () => {
        gsap.set(face, { transformPerspective: 800, transformStyle: "preserve-3d" });
        gsap.set(el.querySelector("[data-text-back]"), { z: -depth });
        const toX = gsap.quickTo(face, "rotationX", { duration: 0.6, ease: "power3" });
        const toY = gsap.quickTo(face, "rotationY", { duration: 0.6, ease: "power3" });
        const move = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          const box = el.getBoundingClientRect();
          toY(((event.clientX - box.left) / box.width - 0.5) * 2 * tilt);
          toX(-((event.clientY - box.top) / box.height - 0.5) * 2 * tilt);
        };
        const leave = () => {
          toX(0);
          toY(0);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        };
      });
    },
    { scope: ref, dependencies: [children, tilt, depth], revertOnUpdate: true },
  );

  return (
    <Comp key={children} ref={ref} data-slot="tilt-text" className={cn("block", className)} style={{ "--text-tilt": color, ...style } as CSSProperties} {...props}>
      <span data-text-face="" className="relative block">
        <span data-text-back="" aria-hidden="true" className="pointer-events-none absolute inset-0 block text-(--text-tilt) opacity-40 select-none">
          {children}
        </span>
        <TextCopy spoken={children} className="relative block">
          {children}
        </TextCopy>
      </span>
    </Comp>
  );
}
