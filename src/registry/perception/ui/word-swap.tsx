"use client";

import { useEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import { bounceEase, gsap, REDUCED, useGSAP, whileVisible } from "@/registry/perception/lib/text-motion";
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
  /** Milliseconds a swap takes. @defaultValue 500 */
  duration?: number;
  /** How far the arriving word overshoots, from 0 (none) to 1. @defaultValue 0 */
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

type Pose = gsap.TweenVars;
type Look = { from: Pose; rest: Pose; to: Pose };

// Where a word comes in from, where it rests, and where it leaves to.
const looks: Record<WordSwapEffect, (blur: number) => Look> = {
  slot: () => ({ from: { yPercent: 100, opacity: 0 }, rest: { yPercent: 0, opacity: 1 }, to: { yPercent: -100, opacity: 0 } }),
  cube: () => ({ from: { rotationX: -90, opacity: 0 }, rest: { rotationX: 0, opacity: 1 }, to: { rotationX: 90, opacity: 0 } }),
  blur: (px) => ({
    from: { filter: `blur(${px}px)`, scale: 1.06, opacity: 0 },
    rest: { filter: "blur(0px)", scale: 1, opacity: 1 },
    to: { filter: `blur(${px}px)`, scale: 0.94, opacity: 0 },
  }),
};

type WordSwapProps = WordSwapOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * A word in a sentence that cycles through others. It stops while hovered, off-screen or
 * `paused`, and holds the first word under reduced motion.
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
  const [swap, setSwap] = useState({ index: 0, previous: null as number | null });
  const [wordsKey, setWordsKey] = useState(words.join("\n"));
  if (wordsKey !== words.join("\n")) {
    setWordsKey(words.join("\n"));
    setSwap({ index: 0, previous: null });
  }
  const live = useRef({ visible: false, hovered: false, still: true, paused, count: words.length, interval, timer: undefined as gsap.core.Tween | undefined, placed: false, index: 0 });
  const ease = bounceEase(bounce);

  /** Keeps one swap timer pending while the words may swap, and none otherwise. */
  const sync = () => {
    const state = live.current;
    const swaps = state.visible && !state.hovered && !state.paused && !state.still && state.count > 1;
    if (!swaps) {
      state.timer?.kill();
      state.timer = undefined;
    } else if (!state.timer)
      state.timer = gsap.delayedCall(state.interval / 1000, () => {
        state.timer = undefined;
        setSwap((s) => ({ index: (s.index + 1) % live.current.count, previous: s.index }));
        sync();
      });
  };

  /** Sets the line's width to the showing word: outright the first time, then eased. */
  const fit = (index: number) => {
    const el = ref.current;
    const word = el?.querySelectorAll<HTMLElement>("[data-word]")[index];
    if (!el || !word || width !== "fit") return;
    const target = Math.ceil(word.offsetWidth) + 1;
    if (live.current.placed && !live.current.still) gsap.to(el, { width: target, duration: duration / 1000, ease, overwrite: "auto" });
    else gsap.set(el, { width: target });
    live.current.placed = true;
  };

  useEffect(() => {
    Object.assign(live.current, { paused, count: words.length, interval });
    sync();
  });
  useEffect(() => {
    const state = live.current;
    return () => {
      state.timer?.kill();
      state.timer = undefined;
    };
  }, []);

  useGSAP(
    () => {
      const el = ref.current!;
      whileVisible(el, (visible) => {
        live.current.visible = visible;
        sync();
      });
      gsap.matchMedia().add({ still: REDUCED, moving: "(prefers-reduced-motion: no-preference)" }, (context) => {
        live.current.still = Boolean(context.conditions?.still);
        if (live.current.still) setSwap({ index: 0, previous: null });
        sync();
      });
    },
    { scope: ref },
  );

  // A swap: the outgoing word leaves to its out pose as the incoming one arrives from its in pose.
  useGSAP(
    () => {
      const el = ref.current!;
      const all = el.querySelectorAll<HTMLElement>("[data-word]");
      const look = looks[effect](blur);
      const incoming = all[swap.index];
      live.current.index = swap.index;
      if (live.current.still) {
        // A swap cut short by reduced motion would otherwise finish hiding its words.
        gsap.killTweensOf(all);
        gsap.set(all, { ...look.rest, clearProps: "transform,filter" });
        fit(swap.index);
        return;
      }
      if (swap.previous === null) {
        gsap.set(incoming, { ...look.rest, clearProps: "transform,filter" });
        fit(swap.index);
        return;
      }
      const at = { duration: duration / 1000, ease, overwrite: "auto" as const };
      gsap.fromTo(all[swap.previous], look.rest, { ...look.to, ...at });
      gsap.fromTo(incoming, look.from, {
        ...look.rest,
        ...at,
        onComplete: () => setSwap((s) => (s.index === swap.index ? { ...s, previous: null } : s)),
      });
      fit(swap.index);
    },
    { scope: ref, dependencies: [swap.index, swap.previous, wordsKey, effect] },
  );

  // Measured again when a word resizes (a webfont loading, a breakpoint); dropped when leaving fit.
  useEffect(() => {
    const el = ref.current!;
    if (width !== "fit") {
      gsap.killTweensOf(el, "width");
      el.style.width = "";
      live.current.placed = false;
      return;
    }
    const observer = new ResizeObserver(() => fit(live.current.index));
    for (const word of el.querySelectorAll("[data-word]")) observer.observe(word);
    return () => observer.disconnect();
    // Observing again only matters when the words or width change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, wordsKey]);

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
      onPointerEnter={(event) => {
        live.current.hovered = true;
        sync();
        onPointerEnter?.(event);
      }}
      onPointerLeave={(event) => {
        live.current.hovered = false;
        sync();
        onPointerLeave?.(event);
      }}
    >
      <span className="sr-only">{words[0]}</span>
      <span aria-hidden="true" data-slot="text-copy" className={cn("relative grid", effect === "cube" && "[perspective:var(--text-perspective)]")}>
        {words.map((word, i) => (
          <span
            key={`${word}-${i}`}
            data-word={i === swap.index ? "in" : i === swap.previous ? "out" : "idle"}
            className={cn(
              "[grid-area:1/1] justify-self-start whitespace-nowrap data-[word=idle]:invisible",
              width === "fit" && "top-0 left-0 data-[word=idle]:absolute data-[word=out]:absolute",
              effect === "cube" && "[transform-origin:50%_50%_-0.5em] backface-hidden",
            )}
          >
            {word}
          </span>
        ))}
      </span>
    </span>
  );
}
