"use client";

import { useEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import { bounceEase, gsap, REDUCED, useGSAP, whileVisible } from "@/registry/perception/lib/text-motion";
import { cn } from "@/registry/perception/lib/utils";

export type Pose = gsap.TweenVars;
/** Where a word comes in from, where it rests, and where it leaves to. */
export type Look = { from: Pose; rest: Pose; to: Pose };

/**
 * Plays one swap, for swaps that animate the words themselves. It must end with the arriving word as
 * plain text, with anything it split reverted, and the leaving word hidden (`autoAlpha: 0` will do).
 * The shell clears the leaving word's styles once it's idle.
 */
export type SwapPlay = (leaving: HTMLElement, arriving: HTMLElement) => gsap.core.Animation;

/** What every swap that plays its own animation takes. These always hold the widest word. */
export interface WordSwapBaseProps {
  /** The words it cycles through, starting with the first. Screen readers hear only the first. */
  words: string[];
  /** Milliseconds each word stays, from 800 to 6000. @defaultValue 2400 */
  interval?: number;
  /** Stops on the current word. @defaultValue false */
  paused?: boolean;
}

/** The settings every word swap shares, with their defaults. */
export interface WordSwapCommonProps {
  /** The words it cycles through, starting with the first. Screen readers hear only the first. */
  words: string[];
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
  /** Stops on the current word. @defaultValue false */
  paused?: boolean;
}

export const WORD_SWAP_COMMON = { interval: 2200, duration: 500, bounce: 0, width: "fit" } as const;

export interface WordSwapperProps extends WordSwapCommonProps, Omit<ComponentProps<"span">, "children"> {
  /** The `data-slot` of the component built on it. */
  slot: string;
  /** Where each word comes in from, rests and leaves to. Give this or `play`. */
  look?: Look;
  /** Animates the two words itself. Give this or `look`; with it the line holds the widest word. */
  play?: SwapPlay;
  copyClassName?: string;
  copyStyle?: CSSProperties;
  /** Classes for each word. */
  wordClassName?: string;
}

/**
 * The shell every word swap runs in: a word in a sentence that cycles through others. It stops
 * while hovered, off-screen or `paused`, and holds the first word under reduced motion.
 */
export function WordSwapper({
  slot,
  look,
  play,
  words,
  interval = WORD_SWAP_COMMON.interval,
  duration = WORD_SWAP_COMMON.duration,
  bounce = WORD_SWAP_COMMON.bounce,
  width: widthProp = WORD_SWAP_COMMON.width,
  paused = false,
  copyClassName,
  copyStyle,
  wordClassName,
  className,
  onPointerEnter,
  onPointerLeave,
  ...props
}: WordSwapperProps) {
  const ref = useRef<HTMLSpanElement>(null);
  // A swap that animates the words itself can't ease the line's width under them.
  const width = play ? "widest" : widthProp;
  const [swap, setSwap] = useState({ index: 0, previous: null as number | null });
  const [wordsKey, setWordsKey] = useState(words.join("\n"));
  if (wordsKey !== words.join("\n")) {
    setWordsKey(words.join("\n"));
    setSwap({ index: 0, previous: null });
  }
  const live = useRef({ visible: false, hovered: false, still: true, paused, count: words.length, interval, timer: undefined as gsap.core.Tween | undefined, placed: false, index: 0, swapping: undefined as gsap.core.Animation | undefined });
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
      const incoming = all[swap.index];
      live.current.index = swap.index;
      if (live.current.still) {
        // A swap cut short by reduced motion would otherwise finish hiding its words. A play
        // finishes, so its own completion reverts what it split.
        live.current.swapping?.progress(1);
        live.current.swapping = undefined;
        gsap.killTweensOf(all);
        gsap.set(all, look ? { ...look.rest, clearProps: "transform,filter" } : { clearProps: "all" });
        fit(swap.index);
        return;
      }
      if (swap.previous === null) {
        // New words can arrive mid-play and keep some of the old word elements, which the play would
        // go on hiding, so it finishes before every word is cleared.
        live.current.swapping?.progress(1);
        live.current.swapping = undefined;
        gsap.set(play ? all : incoming, look ? { ...look.rest, clearProps: "transform,filter" } : { clearProps: "all" });
        fit(swap.index);
        return;
      }
      if (play) {
        live.current.swapping?.progress(1);
        const index = swap.index;
        live.current.swapping = gsap
          .timeline({
            onComplete: () => {
              live.current.swapping = undefined;
              setSwap((s) => (s.index === index ? { ...s, previous: null } : s));
            },
          })
          .add(play(all[swap.previous], incoming));
        return;
      }
      if (!look) return;
      const at = { duration: duration / 1000, ease, overwrite: "auto" as const };
      gsap.fromTo(all[swap.previous], look.rest, { ...look.to, ...at });
      gsap.fromTo(incoming, look.from, {
        ...look.rest,
        ...at,
        onComplete: () => setSwap((s) => (s.index === swap.index ? { ...s, previous: null } : s)),
      });
      fit(swap.index);
    },
    { scope: ref, dependencies: [swap.index, swap.previous, wordsKey] },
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
      data-slot={slot}
      data-width={width}
      className={cn(
        // Clips only top and bottom, so a longer word isn't cut while the line widens to fit it.
        "relative -mb-[0.14em] inline-block overflow-x-visible overflow-y-clip pb-[0.14em] align-bottom",
        className,
      )}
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
      <span aria-hidden="true" data-slot="text-copy" className={cn("relative grid", copyClassName)} style={copyStyle}>
        {words.map((word, i) => (
          <span
            key={`${word}-${i}`}
            data-word={i === swap.index ? "in" : i === swap.previous ? "out" : "idle"}
            className={cn(
              "[grid-area:1/1] justify-self-start whitespace-nowrap data-[word=idle]:invisible",
              width === "fit" && "top-0 left-0 data-[word=idle]:absolute data-[word=out]:absolute",
              wordClassName,
            )}
          >
            {word}
          </span>
        ))}
      </span>
    </span>
  );
}
