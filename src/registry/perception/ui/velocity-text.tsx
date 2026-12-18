"use client";

import { useRef, type ComponentProps, type ElementType } from "react";
import { gsap, ScrollTrigger, TextCopy, useGSAP } from "@/registry/perception/lib/text-motion";
import { cn } from "@/registry/perception/lib/utils";

export interface VelocityTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /** Most degrees the text leans, from 1 to 20. @defaultValue 8 */
  lean?: number;
  /** How hard it is to lean: scroll speed, in pixels a second, for each degree. From 60 to 1200. @defaultValue 300 */
  resistance?: number;
  /** The text. */
  children: string;
}

export const VELOCITY_TEXT_DEFAULTS = { lean: 8, resistance: 300 } as const;

type VelocityTextProps = VelocityTextOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * Text that leans with how fast the page scrolls, and settles upright when scrolling stops. Under
 * reduced motion it stays upright.
 */
export function VelocityText({ as: Comp = "span", lean = VELOCITY_TEXT_DEFAULTS.lean, resistance = VELOCITY_TEXT_DEFAULTS.resistance, children, className, ...props }: VelocityTextProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current!;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        let target = 0;
        // Upright again, it holds no transform, so classes on the text apply.
        const skew = gsap.quickTo(el, "skewY", { duration: 0.8, ease: "power3", onComplete: () => target === 0 && gsap.set(el, { clearProps: "transform" }) });
        const to = (degrees: number) => {
          target = degrees;
          skew(degrees);
        };
        const clamp = gsap.utils.clamp(-lean, lean);
        const trigger = ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top", onUpdate: (self) => to(clamp(self.getVelocity() / -resistance)) });
        const settle = () => to(0);
        ScrollTrigger.addEventListener("scrollEnd", settle);
        return () => {
          trigger.kill();
          ScrollTrigger.removeEventListener("scrollEnd", settle);
        };
      });
    },
    { scope: ref, dependencies: [children, lean, resistance], revertOnUpdate: true },
  );

  return (
    <Comp key={children} ref={ref} data-slot="velocity-text" className={cn("block origin-left", className)} {...props}>
      <TextCopy spoken={children}>{children}</TextCopy>
    </Comp>
  );
}
