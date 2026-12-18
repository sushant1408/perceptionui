"use client";

import { useRef, type ComponentProps, type ElementType } from "react";
import { gsap, SplitText, TextCopy, useGSAP } from "@/registry/perception/lib/text-motion";

export interface ScrollRevealTextOwnProps {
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

export const SCROLL_REVEAL_TEXT_DEFAULTS = { dim: 0.2, start: 15, length: 25 } as const;

type ScrollRevealTextProps = ScrollRevealTextOwnProps & Omit<ComponentProps<"p">, "children">;

/**
 * Text that lights up word by word as it scrolls into view, tied 1:1 to the scrollbar. Without
 * JavaScript, and under reduced motion, the text shows in full.
 */
export function ScrollRevealText({
  as: Comp = "p",
  dim = SCROLL_REVEAL_TEXT_DEFAULTS.dim,
  start = SCROLL_REVEAL_TEXT_DEFAULTS.start,
  length = SCROLL_REVEAL_TEXT_DEFAULTS.length,
  children,
  ...props
}: ScrollRevealTextProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const copy = ref.current!.querySelector<HTMLElement>("[data-slot=text-copy]")!;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        for (const word of SplitText.create(copy, { type: "words", aria: "none" }).words)
          gsap.fromTo(
            word,
            { opacity: dim },
            { opacity: 1, ease: "none", scrollTrigger: { trigger: word, start: `top ${100 - start}%`, end: `top ${100 - start - length}%`, scrub: true } },
          );
      });
    },
    { scope: ref, dependencies: [children, dim, start, length], revertOnUpdate: true },
  );

  return (
    <Comp key={children} ref={ref} data-slot="scroll-reveal-text" {...props}>
      <TextCopy spoken={children}>{children}</TextCopy>
    </Comp>
  );
}
