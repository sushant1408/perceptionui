"use client";

import { useRef, type ComponentProps, type CSSProperties, type ElementType } from "react";
import { gsap, TextCopy, toEase, useGSAP } from "@/registry/perception/lib/text-motion";
import { cn } from "@/registry/perception/lib/utils";

export interface UnderlineTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /** Milliseconds the line takes to draw or leave, from 50 to 1200. @defaultValue 450 */
  duration?: number;
  /** Pixels of line, from 1 to 10. @defaultValue 3 */
  thickness?: number;
  /** A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. @defaultValue "power3.inOut" */
  easing?: string;
  /** The line's color: any CSS color. Pass your brand color. @defaultValue "var(--primary)" */
  color?: string;
  /** The text. */
  children: string;
}

export const UNDERLINE_TEXT_DEFAULTS = { duration: 450, thickness: 3, easing: "power3.inOut", color: "var(--primary)" } as const;

/** It suits links, so it takes a link's attributes for `as="a"`. */
type UnderlineTextProps = UnderlineTextOwnProps & Omit<ComponentProps<"span">, "children" | "color"> & Pick<ComponentProps<"a">, "href" | "target" | "rel">;

/**
 * Text whose underline draws in from the side the pointer enters, and leaves by the side it exits.
 * Keyboard focus draws it too. On a touch screen the line is always drawn.
 */
export function UnderlineText({
  as: Comp = "span",
  duration = UNDERLINE_TEXT_DEFAULTS.duration,
  thickness = UNDERLINE_TEXT_DEFAULTS.thickness,
  easing = UNDERLINE_TEXT_DEFAULTS.easing,
  color = UNDERLINE_TEXT_DEFAULTS.color,
  children,
  className,
  style,
  ...props
}: UnderlineTextProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current!;
      gsap.matchMedia().add({ fine: "(hover: hover) and (pointer: fine)", reduce: "(prefers-reduced-motion: reduce)" }, (context) => {
        const { fine, reduce } = context.conditions!;
        if (!fine) return;
        const side = (x: number) => {
          const box = el.getBoundingClientRect();
          return x < box.left + box.width / 2 ? "0%" : "100%";
        };
        // Drawn while the pointer is over it or it holds keyboard focus, so a focused link shows its line.
        let hovered = false;
        let focused = false;
        const draw = (from: string) => {
          gsap.set(el, { "--text-side": from });
          gsap.to(el, { "--text-line": hovered || focused ? "100%" : "0%", duration: reduce ? 0 : duration / 1000, ease: toEase(easing), overwrite: true });
        };
        const enter = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          hovered = true;
          draw(side(event.clientX));
        };
        const leave = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          hovered = false;
          draw(side(event.clientX));
        };
        const focus = () => {
          focused = true;
          draw("0%");
        };
        const blur = () => {
          focused = false;
          draw("100%");
        };
        el.addEventListener("pointerenter", enter);
        el.addEventListener("pointerleave", leave);
        el.addEventListener("focusin", focus);
        el.addEventListener("focusout", blur);
        return () => {
          el.removeEventListener("pointerenter", enter);
          el.removeEventListener("pointerleave", leave);
          el.removeEventListener("focusin", focus);
          el.removeEventListener("focusout", blur);
        };
      });
    },
    { scope: ref, dependencies: [children, duration, easing], revertOnUpdate: true },
  );

  return (
    <Comp
      key={children}
      ref={ref}
      data-slot="underline-text"
      // Drawn by default, so touch screens show the line with no JavaScript; a mouse or pen hides it until hover.
      className={cn("[--text-line:100%] [--text-side:0%] [@media(hover:hover)_and_(pointer:fine)]:[--text-line:0%]", className)}
      style={
        {
          backgroundImage: `linear-gradient(${color}, ${color})`,
          backgroundRepeat: "no-repeat",
          backgroundSize: `var(--text-line) ${thickness}px`,
          backgroundPosition: "var(--text-side) 100%",
          paddingBottom: "0.06em",
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      <TextCopy spoken={children}>{children}</TextCopy>
    </Comp>
  );
}
