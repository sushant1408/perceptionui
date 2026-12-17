"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import { Spoken, textEasing, useReducedMotion, useRunning } from "@/registry/perception/lib/text-motion";
import { cn } from "@/registry/perception/lib/utils";

export type WordSwapEffect = "slot" | "cube" | "blur";

export interface WordSwapOwnProps {
  /** The words it cycles through, starting with the first. Screen readers hear only the first. */
  words: string[];
  /**
   * How one word gives way to the next. `slot` rolls up, `cube` turns over, `blur` blurs out as
   * the next sharpens.
   * @remarks `"slot" | "cube" | "blur"`
   * @defaultValue "slot"
   */
  effect?: WordSwapEffect;
  /** Milliseconds each word stays. @defaultValue 2200 */
  interval?: number;
  /** Milliseconds the change takes. @defaultValue 500 */
  duration?: number;
  /** Any CSS easing. `textEasing` from `text-motion` has the named curves. @defaultValue textEasing.outExpo */
  easing?: string;
  /**
   * `"fit"` eases the line's width to each word; `"widest"` holds the widest word's width, so
   * nothing after it moves.
   * @remarks `"fit" | "widest"`
   * @defaultValue "fit"
   */
  width?: "fit" | "widest";
  /** Pixels of 3D perspective. Cube only. @defaultValue 600 */
  perspective?: number;
  /** Pixels of blur at the start and end. Blur only. @defaultValue 8 */
  blur?: number;
  /** Stops on the current word. @defaultValue false */
  paused?: boolean;
}

/** Defaults, as tuned in the prototype. */
export const WORD_SWAP_DEFAULTS = {
  effect: "slot",
  interval: 2200,
  duration: 500,
  easing: textEasing.outExpo,
  width: "fit",
  perspective: 600,
  blur: 8,
} as const;

// Written out in full: Tailwind only generates classes it can read in the source.
const looks: Record<WordSwapEffect, string> = {
  slot: "data-[word=idle]:translate-y-full data-[word=out]:-translate-y-full",
  cube: "[transform-origin:50%_50%_-0.5em] backface-hidden data-[word=idle]:[transform:rotateX(-90deg)] data-[word=out]:[transform:rotateX(90deg)]",
  blur: "data-[word=idle]:scale-106 data-[word=idle]:blur-(--text-blur) data-[word=out]:scale-94 data-[word=out]:blur-(--text-blur)",
};

type WordSwapProps = WordSwapOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * A word in a sentence that cycles through others. It stops while hovered, off-screen or in a
 * hidden tab, and holds the first word under reduced motion.
 */
export function WordSwap({
  words,
  effect = WORD_SWAP_DEFAULTS.effect,
  interval = WORD_SWAP_DEFAULTS.interval,
  duration = WORD_SWAP_DEFAULTS.duration,
  easing = WORD_SWAP_DEFAULTS.easing,
  width = WORD_SWAP_DEFAULTS.width,
  perspective = WORD_SWAP_DEFAULTS.perspective,
  blur = WORD_SWAP_DEFAULTS.blur,
  paused = false,
  className,
  style,
  onPointerEnter,
  onPointerLeave,
  ...props
}: WordSwapProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const { running, hover } = useRunning(ref, paused, { onPointerEnter, onPointerLeave });
  const still = useReducedMotion();
  // `arriving` holds the next word in its waiting pose for one frame, so it always enters from
  // the same side, even with two words, where it would otherwise turn back from where it left.
  const [swap, setSwap] = useState({ index: 0, previous: null as number | null, arriving: false });
  const [wordsKey, setWordsKey] = useState(words.join("\n"));
  if (wordsKey !== words.join("\n")) {
    setWordsKey(words.join("\n"));
    setSwap({ index: 0, previous: null, arriving: false });
  }
  const index = still ? 0 : swap.index % words.length;
  const previous = still || swap.previous === null ? null : swap.previous % words.length;

  const swaps = running && words.length > 1;
  useEffect(() => {
    if (!swaps) return;
    const timer = setInterval(() => {
      setSwap((s) => ({ index: (s.index + 1) % words.length, previous: s.index, arriving: true }));
    }, interval);
    return () => clearInterval(timer);
  }, [swaps, interval, words.length]);

  useEffect(() => {
    if (!swap.arriving) return;
    // A frame in the waiting pose, so the transition starts from it.
    const frame = requestAnimationFrame(() => setSwap((s) => ({ ...s, arriving: false })));
    return () => cancelAnimationFrame(frame);
  }, [swap.arriving]);

  // offsetWidth ignores transforms, which scale or turn the waiting words. Measured again when the
  // words resize, which covers the webfont arriving and breakpoint font sizes.
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [widths, setWidths] = useState<number[]>([]);
  useLayoutEffect(() => {
    if (width !== "fit") return;
    const measure = () => setWidths(wordRefs.current.map((el) => el?.offsetWidth ?? 0));
    measure();
    const observer = new ResizeObserver(measure);
    for (const el of wordRefs.current) if (el) observer.observe(el);
    return () => observer.disconnect();
  }, [width, wordsKey]);

  const fitted = width === "fit" && widths[index] ? Math.ceil(widths[index]) + 1 : undefined;
  const vars = {
    "--text-duration": `${duration}ms`,
    "--text-easing": easing,
    "--text-blur": `${blur}px`,
    "--text-perspective": `${perspective}px`,
    width: fitted,
  } as CSSProperties;

  return (
    <span
      ref={ref}
      data-slot="word-swap"
      data-effect={effect}
      data-width={width}
      className={cn(
        // Clips only top and bottom, so a longer word isn't cut while the line widens to fit it.
        "relative -mb-[0.14em] inline-block overflow-x-visible overflow-y-clip pb-[0.14em] align-bottom",
        fitted !== undefined && "transition-[width] duration-(--text-duration) ease-(--text-easing)",
        effect === "cube" && "overflow-visible",
        className,
      )}
      style={{ ...vars, ...style }}
      {...props}
      {...hover}
    >
      <Spoken text={words[0]} className={cn("grid", effect === "cube" && "[perspective:var(--text-perspective)]")}>
        {words.map((word, i) => {
          const state = i === index ? (swap.arriving ? "idle" : "in") : i === previous ? "out" : "idle";
          return (
            <span
              key={`${word}-${i}`}
              ref={(el) => {
                wordRefs.current[i] = el;
              }}
              data-word={state}
              className={cn(
                "[grid-area:1/1] justify-self-start whitespace-nowrap transition-[translate,opacity,filter,scale,transform] duration-(--text-duration) ease-(--text-easing)",
                "data-[word=idle]:opacity-0 data-[word=idle]:transition-none data-[word=out]:opacity-0",
                width === "fit" && i !== index && "absolute top-0 left-0",
                looks[effect],
                "motion-reduce:transition-opacity motion-reduce:duration-200",
              )}
            >
              {word}
            </span>
          );
        })}
      </Spoken>
    </span>
  );
}
