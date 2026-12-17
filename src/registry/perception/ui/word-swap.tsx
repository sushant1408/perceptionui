"use client";

import { animate, AnimatePresence, motion, useIsPresent, type TargetAndTransition, type Transition } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { Spoken, useReducedMotion, useRunning } from "@/registry/perception/lib/text-motion";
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
  /** Milliseconds the spring takes to settle. @defaultValue 500 */
  duration?: number;
  /** How far the spring overshoots, from 0 (none) to 1. @defaultValue 0 */
  bounce?: number;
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
  bounce: 0,
  width: "fit",
  perspective: 600,
  blur: 8,
} as const;

type Look = { initial: TargetAndTransition; animate: TargetAndTransition; exit: TargetAndTransition };

// Where a word comes in from and leaves to. Each swap mounts a fresh word, so it always enters
// from `initial`, whichever word left last.
const looks: Record<WordSwapEffect, (blur: number) => Look> = {
  slot: () => ({ initial: { y: "100%", opacity: 0 }, animate: { y: "0%", opacity: 1 }, exit: { y: "-100%", opacity: 0 } }),
  cube: () => ({ initial: { rotateX: -90, opacity: 0 }, animate: { rotateX: 0, opacity: 1 }, exit: { rotateX: 90, opacity: 0 } }),
  blur: (px) => ({
    initial: { filter: `blur(${px}px)`, scale: 1.06, opacity: 0 },
    animate: { filter: "blur(0px)", scale: 1, opacity: 1 },
    exit: { filter: `blur(${px}px)`, scale: 0.94, opacity: 0 },
  }),
};
const fade: Look = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } };

function Word({ look, transition, className, children }: { look: Look; transition: Transition; className: string; children: ReactNode }) {
  const present = useIsPresent();
  return (
    <motion.span data-word={present ? "in" : "out"} className={className} initial={look.initial} animate={look.animate} exit={look.exit} transition={transition}>
      {children}
    </motion.span>
  );
}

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
  bounce = WORD_SWAP_DEFAULTS.bounce,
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
  const [swap, setSwap] = useState({ index: 0, previous: null as number | null });
  const [wordsKey, setWordsKey] = useState(words.join("\n"));
  if (wordsKey !== words.join("\n")) {
    setWordsKey(words.join("\n"));
    setSwap({ index: 0, previous: null });
  }
  const index = still ? 0 : swap.index % words.length;

  const swaps = running && words.length > 1;
  useEffect(() => {
    if (!swaps) return;
    const timer = setInterval(() => setSwap((s) => ({ index: (s.index + 1) % words.length, previous: s.index })), interval);
    return () => clearInterval(timer);
  }, [swaps, interval, words.length]);

  // Invisible copies are measured, so transforms on the moving words never skew the width.
  // offsetWidth ignores transforms; measured again when the copies resize (webfont, breakpoints).
  const measureRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [widths, setWidths] = useState<number[]>([]);
  useLayoutEffect(() => {
    if (width !== "fit") return;
    const measure = () => setWidths(measureRefs.current.map((el) => el?.offsetWidth ?? 0));
    measure();
    const observer = new ResizeObserver(measure);
    for (const el of measureRefs.current) if (el) observer.observe(el);
    return () => observer.disconnect();
  }, [width, wordsKey]);

  const fitted = width === "fit" && widths[index] ? Math.ceil(widths[index]) + 1 : undefined;
  const transition: Transition = still ? { duration: 0.2 } : { type: "spring", visualDuration: duration / 1000, bounce };
  const look = still ? fade : looks[effect](blur);
  const copy = "[grid-area:1/1] justify-self-start whitespace-nowrap";

  // The first width is set outright; later ones spring there.
  const placed = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (fitted === undefined) {
      el.style.width = "";
      placed.current = false;
      return;
    }
    if (!placed.current) {
      placed.current = true;
      el.style.width = `${fitted}px`;
      return;
    }
    const controls = animate(el, { width: fitted }, transition);
    return () => controls.stop();
    // transition is rebuilt each render; its inputs are the dependencies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitted, still, duration, bounce]);

  return (
    <span
      ref={ref}
      data-slot="word-swap"
      data-effect={effect}
      data-width={width}
      className={cn(
        // Clips only top and bottom, so a longer word isn't cut while the line widens to fit it.
        "relative -mb-[0.14em] inline-block overflow-x-visible overflow-y-clip pb-[0.14em] align-bottom",
        effect === "cube" && "overflow-visible",
        className,
      )}
      style={{ ...style, ...(effect === "cube" ? { "--text-perspective": `${perspective}px` } : {}) } as CSSProperties}
      {...props}
      {...hover}
    >
      <Spoken text={words[0]} className={cn("relative grid", effect === "cube" && "[perspective:var(--text-perspective)]")}>
        {width === "fit"
          ? words.map((word, i) => (
              <span
                key={`${word}-${i}`}
                ref={(el) => {
                  measureRefs.current[i] = el;
                }}
                data-word-measure=""
                className="invisible absolute top-0 left-0 whitespace-nowrap"
              >
                {word}
              </span>
            ))
          : words.map((word, i) => (
              <span key={`${word}-${i}`} data-word-ghost="" className={cn("invisible", copy)}>
                {word}
              </span>
            ))}
        <AnimatePresence mode="popLayout" initial={false}>
          <Word
            key={`${index}-${words[index]}`}
            look={look}
            transition={transition}
            className={cn(copy, effect === "cube" && "[transform-origin:50%_50%_-0.5em] backface-hidden")}
          >
            {words[index]}
          </Word>
        </AnimatePresence>
      </Spoken>
    </span>
  );
}
