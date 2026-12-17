"use client";

import { useRef, type ComponentProps, type ElementType } from "react";
import { gsap, SplitText, useGSAP } from "@/registry/perception/lib/text-motion";

export interface ScrollTextOwnProps {
  /**
   * The element to render, such as `"p"` or `"h2"`.
   * @remarks `ElementType`
   * @defaultValue "p"
   */
  as?: ElementType;
  /** Opacity of the words not yet read. @defaultValue 0.2 */
  dim?: number;
  /** How far into the viewport, in percent of its height, a word starts to light up. @defaultValue 15 */
  start?: number;
  /** How much further, in percent of the viewport's height, a word scrolls before it's fully lit. @defaultValue 25 */
  length?: number;
  /** The text. */
  children: string;
}

type ScrollTextProps = ScrollTextOwnProps & Omit<ComponentProps<"p">, "children">;

/**
 * Text that lights up word by word as it scrolls into view, tied 1:1 to the scrollbar. Without
 * JavaScript, and under reduced motion, the text shows in full.
 */
export function ScrollText({ as: Comp = "p", dim = 0.2, start = 15, length = 25, children, className, style, ...props }: ScrollTextProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const copy = ref.current!.querySelector<HTMLElement>("[data-slot=text-copy]")!;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        for (const word of SplitText.create(copy, { type: "words", aria: "none" }).words)
          gsap.fromTo(
            word,
            { opacity: dim },
            {
              opacity: 1,
              ease: "none",
              scrollTrigger: { trigger: word, start: `top ${100 - start}%`, end: `top ${100 - start - length}%`, scrub: true },
            },
          );
      });
    },
    { scope: ref, dependencies: [children, dim, start, length], revertOnUpdate: true },
  );

  return (
    <Comp key={children} ref={ref} data-slot="scroll-text" className={className} style={style} {...props}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true" data-slot="text-copy">
        {children}
      </span>
    </Comp>
  );
}
