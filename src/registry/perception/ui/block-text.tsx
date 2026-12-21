"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, SplitText, type Trigger } from "@/registry/perception/lib/text-motion";

export interface BlockTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /**
   * When it plays. `"view"` waits until half of it is on screen, then plays once; `"mount"` plays
   * as soon as the page paints. Change the React `key` to play it again.
   * @remarks `"view" | "mount"`
   * @defaultValue "view"
   */
  trigger?: Trigger;
  /** Milliseconds before it starts. @defaultValue 0 */
  delay?: number;
  /** Milliseconds each bar takes to sweep in and out, from 50 to 2000. @defaultValue 900 */
  duration?: number;
  /** Milliseconds between one line and the next, from 0 to 400. @defaultValue 140 */
  stagger?: number;
  /**
   * The bar's color: any CSS color. Pass your brand color, since a black-and-white theme's primary is close to the text color.
   * @defaultValue "var(--primary)"
   */
  color?: string;
  /** The text. */
  children: string;
}

export const BLOCK_TEXT_DEFAULTS = { duration: 900, stagger: 140, color: "var(--primary)" } as const;

type BlockTextProps = BlockTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text revealed by a solid bar that sweeps across each line. Under reduced motion it fades in. */
export function BlockText({ duration = BLOCK_TEXT_DEFAULTS.duration, stagger = BLOCK_TEXT_DEFAULTS.stagger, color = BLOCK_TEXT_DEFAULTS.color, children, ...props }: BlockTextProps) {
  return (
    <TextEntrance
      slot="block-text"
      text={children}
      spoken={children}
      copyClassName="block"
      settings={{ duration, stagger, color }}
      play={(copy) => {
        // Lines shrink-wrap the widest one while split; the box keeps its layout width, so nothing beside it moves.
        gsap.set(copy, { width: parseFloat(getComputedStyle(copy).width), autoRound: false });
        const split = SplitText.create(copy, { type: "lines,words", aria: "none" });
        const half = duration / 2000;
        // A line shrinks to fit its bar, so it keeps its place in centered or end-aligned text.
        const align = getComputedStyle(copy).textAlign;
        const margins = align === "center" ? { marginLeft: "auto", marginRight: "auto" } : align === "right" || align === "end" ? { marginLeft: "auto" } : {};
        const tl = gsap.timeline({
          onComplete: () => {
            split.revert();
            gsap.set(copy, { clearProps: "width" });
          },
        });
        (split.lines as HTMLElement[]).forEach((line, i) => {
          // Each line gets its own bar; reverting the split takes the bars away with it.
          const bar = document.createElement("span");
          bar.dataset.textBar = "";
          line.append(bar);
          gsap.set(line, { position: "relative", width: "fit-content", ...margins });
          gsap.set(bar, { position: "absolute", inset: "0.06em -0.06em", background: color, scaleX: 0 });
          const words = line.querySelectorAll("div");
          gsap.set(words, { opacity: 0 });
          const at = (i * stagger) / 1000;
          tl.to(bar, { scaleX: 1, transformOrigin: "left", duration: half, ease: "power3.inOut" }, at)
            .set(words, { opacity: 1 }, at + half)
            .set(bar, { transformOrigin: "right" }, at + half)
            .to(bar, { scaleX: 0, duration: half, ease: "power3.inOut" }, at + half);
        });
        return tl;
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
