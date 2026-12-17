import { Fragment, type ComponentProps, type CSSProperties, type ElementType } from "react";
import { Spoken } from "@/registry/perception/lib/text-motion";
import { cn } from "@/registry/perception/lib/utils";

export interface ScrollTextOwnProps {
  /**
   * The element to render, such as `"p"` or `"h2"`.
   * @remarks `ElementType`
   * @defaultValue "p"
   */
  as?: ElementType;
  /** Opacity of the words not yet read. @defaultValue 0.2 */
  dim?: number;
  /** How far into the viewport a word starts to light up, in percent of its trip across it. @defaultValue 15 */
  start?: number;
  /** How much of its trip a word takes to light up fully, in percent. @defaultValue 25 */
  length?: number;
  /** The text. */
  children: string;
}

// The `animation` shorthand from animate-text-read resets the timeline, so the timeline and range
// are important. Written out in full: Tailwind only generates classes it can read in the source.
const read =
  "motion-safe:supports-[animation-timeline:view()]:animate-text-read motion-safe:supports-[animation-timeline:view()]:[animation-timeline:view()]! motion-safe:supports-[animation-timeline:view()]:[animation-range:cover_var(--text-start)_cover_calc(var(--text-start)+var(--text-length))]!";

type ScrollTextProps = ScrollTextOwnProps & Omit<ComponentProps<"p">, "children">;

/**
 * Text that lights up word by word as it scrolls into view, tied 1:1 to the scrollbar. It runs
 * on CSS scroll-driven animations; where they aren't supported, and under reduced motion, the
 * text shows in full.
 */
export function ScrollText({ as: Comp = "p", dim = 0.2, start = 15, length = 25, children, className, style, ...props }: ScrollTextProps) {
  const words = children.split(/\s+/).filter(Boolean);
  return (
    <Comp
      data-slot="scroll-text"
      className={cn(className)}
      style={{ "--text-dim": dim, "--text-start": `${start}%`, "--text-length": `${length}%`, ...style } as CSSProperties}
      {...props}
    >
      <Spoken text={children}>
        {words.map((word, i) => (
          <Fragment key={i}>
            {i > 0 ? " " : null}
            <span data-text-part="" className={cn("inline-block", read)}>
              {word}
            </span>
          </Fragment>
        ))}
      </Spoken>
    </Comp>
  );
}
