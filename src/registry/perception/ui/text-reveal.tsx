"use client";

import {
  Children,
  isValidElement,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import {
  scatter,
  splitText,
  Spoken,
  springEasing,
  TextNoScript,
  textEasing,
  useReducedMotion,
  useTrigger,
  type Token,
  type Trigger,
} from "@/registry/perception/lib/text-motion";
import { cn } from "@/registry/perception/lib/utils";

export type TextRevealEffect =
  | "rise"
  | "mask"
  | "blur"
  | "wipe"
  | "pop"
  | "converge"
  | "flip"
  | "random"
  | "split"
  | "type"
  | "scramble"
  | "mark";

export interface TextRevealOwnProps {
  /**
   * How the text arrives. `rise`, `pop`, `converge`, `flip` and `random` move letters; `mask` and
   * `blur` move words; `wipe` and `split` move the whole block; `type` types it out; `scramble`
   * settles random glyphs into the letters; `mark` highlights, underlines or strikes words.
   * @remarks `"rise" | "mask" | "blur" | "wipe" | "pop" | "converge" | "flip" | "random" | "split" | "type" | "scramble" | "mark"`
   * @defaultValue "rise"
   */
  effect?: TextRevealEffect;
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
  /** Milliseconds before it starts. 0, or 300 for `mark`. */
  delay?: number;
  /**
   * Milliseconds each part takes. Every effect but `type` and `scramble`. Rise 600, mask 750,
   * blur 800, wipe 1200, pop 500, converge 900, flip 700, random 500, split 900, mark 600.
   */
  duration?: number;
  /** Milliseconds between one part and the next. Rise 18, mask 60, blur 80, pop 22, flip 25, scramble 28. */
  stagger?: number;
  /**
   * Any CSS easing. `textEasing` from `text-motion` has the named curves. Out for rise, blur, flip
   * and random; out expo for mask, converge and split; in-out for wipe and mark. Pop uses a spring.
   */
  easing?: string;
  /** Pixels each part travels. Rise 12, split 60. */
  distance?: number;
  /** Pixels of blur at the start. Blur 10, random 4. */
  blur?: number;
  /** Width of the wipe's soft edge, in percent. Wipe only. @defaultValue 20 */
  softness?: number;
  /** How much the spring overshoots, from 0 to 1. Pop only. @defaultValue 0.4 */
  bounce?: number;
  /** The scale letters start at. Pop only. @defaultValue 0.3 */
  fromScale?: number;
  /** Converge: how far apart letters start, in em (0.35). Random: milliseconds the arrivals spread over (800). */
  spread?: number;
  /** Degrees letters start tipped back. Flip only. @defaultValue 90 */
  angle?: number;
  /** Milliseconds the bottom half waits after the top. Split only. @defaultValue 80 */
  secondDelay?: number;
  /** Letters typed per second. Type only. @defaultValue 28 */
  speed?: number;
  /** How uneven the typing is, from 0 (machine) to 1. Type only. @defaultValue 0.35 */
  variance?: number;
  /** How many times longer it waits after punctuation. Type only. @defaultValue 4 */
  punctuationPause?: number;
  /**
   * The typing caret. Type only.
   * @remarks `"bar" | "block" | "none"`
   * @defaultValue "bar"
   */
  caret?: "bar" | "block" | "none";
  /** Milliseconds a letter scrambles before it settles. Scramble only. @defaultValue 500 */
  scrambleTime?: number;
  /** Milliseconds between glyph changes. Scramble only. @defaultValue 50 */
  flicker?: number;
  /**
   * The glyphs it scrambles through. Scramble only. Use `font-mono` on it, so the glyphs don't
   * change width as they flicker.
   * @remarks `"symbols" | "letters" | "binary"`
   * @defaultValue "symbols"
   */
  glyphs?: "symbols" | "letters" | "binary";
  /**
   * How marked words are marked. Mark only. Put the words in a `<mark>`; with none, the last word
   * is marked.
   * @remarks `"highlight" | "underline" | "strike"`
   * @defaultValue "highlight"
   */
  markStyle?: "highlight" | "underline" | "strike";
  /** The text. A string, or for `mark`, a string with one level of `<mark>`. */
  children: ReactNode;
}

type Settings = Required<Omit<TextRevealOwnProps, "effect" | "as" | "trigger" | "children">>;

const base: Settings = {
  delay: 0,
  duration: 600,
  stagger: 0,
  easing: textEasing.out,
  distance: 0,
  blur: 0,
  softness: 20,
  bounce: 0.4,
  fromScale: 0.3,
  spread: 0,
  angle: 90,
  secondDelay: 80,
  speed: 28,
  variance: 0.35,
  punctuationPause: 4,
  caret: "bar",
  scrambleTime: 500,
  flicker: 50,
  glyphs: "symbols",
  markStyle: "highlight",
};

/** Each effect's settings, as tuned in the prototype. */
export const TEXT_REVEAL_DEFAULTS: Record<TextRevealEffect, Partial<Settings>> = {
  rise: { duration: 600, stagger: 18, distance: 12, easing: textEasing.out },
  mask: { duration: 750, stagger: 60, easing: textEasing.outExpo },
  blur: { duration: 800, stagger: 80, blur: 10, easing: textEasing.out },
  wipe: { duration: 1200, softness: 20, easing: textEasing.inOut },
  pop: { duration: 500, stagger: 22, bounce: 0.4, fromScale: 0.3 },
  converge: { duration: 900, spread: 0.35, easing: textEasing.outExpo },
  flip: { duration: 700, stagger: 25, angle: 90, easing: textEasing.out },
  random: { duration: 500, spread: 800, blur: 4, easing: textEasing.out },
  split: { duration: 900, distance: 60, secondDelay: 80, easing: textEasing.outExpo },
  type: { speed: 28, variance: 0.35, punctuationPause: 4, caret: "bar" },
  scramble: { scrambleTime: 500, stagger: 28, flicker: 50, glyphs: "symbols" },
  mark: { duration: 600, delay: 300, markStyle: "highlight", easing: textEasing.inOut },
};

/** Plain text, and which character ranges sit in a `<mark>`. */
function readMarked(children: ReactNode) {
  let text = "";
  const ranges: [number, number][] = [];
  const read = (node: ReactNode): string =>
    Children.toArray(node)
      .map((child) => (typeof child === "string" || typeof child === "number" ? String(child) : isValidElement<{ children?: ReactNode }>(child) ? read(child.props.children) : ""))
      .join("");
  for (const child of Children.toArray(children)) {
    if (isValidElement<{ children?: ReactNode }>(child) && child.type === "mark") {
      const marked = read(child.props.children);
      ranges.push([text.length, text.length + marked.length]);
      text += marked;
    } else text += read(child);
  }
  return { text, ranges };
}

/** Word indexes that overlap a marked range, or the last word when nothing is marked. */
function markedWords(text: string, ranges: [number, number][]) {
  const words: number[] = [];
  let at = 0;
  let index = 0;
  for (const part of text.split(/(\s+)/)) {
    if (part && !/^\s+$/.test(part)) {
      const [start, end] = [at, at + part.length];
      if (ranges.some(([from, to]) => from < end && to > start)) words.push(index);
      index++;
    }
    at += part.length;
  }
  return new Set(ranges.length ? words : index ? [index - 1] : []);
}

// Written out in full: Tailwind only generates classes it can read in the source.
const animations = {
  rise: "animate-text-rise",
  mask: "animate-text-mask",
  blur: "animate-text-blur",
  pop: "animate-text-pop",
  converge: "animate-text-converge",
  flip: "animate-text-flip",
  random: "animate-text-random",
} as const;
type LetterEffect = "rise" | "pop" | "converge" | "flip" | "random";
const letterEffects = new Set<TextRevealEffect>(["rise", "pop", "converge", "flip", "random"]);
const reduced = "motion-reduce:animate-text-fade";
const ms = (value: number) => `${Math.round(value * 1000) / 1000}ms`;

function Letters({ tokens, effect, s, count }: { tokens: Token[]; effect: LetterEffect; s: Settings; count: number }) {
  return tokens.map((token, k) =>
    token.kind === "space" ? (
      " "
    ) : (
      <span key={k} className={cn("inline-block whitespace-nowrap", effect === "flip" && "[perspective:600px]")}>
        {token.graphemes.map((g) => (
          <span
            key={g.index}
            data-text-part=""
            className={cn(
              "inline-block whitespace-pre",
              animations[effect],
              effect === "flip" && "origin-bottom [backface-visibility:hidden]",
              reduced,
            )}
            style={
              {
                animationDelay: ms(s.delay + (effect === "random" ? scatter(g.index) * s.spread : g.index * s.stagger)),
                "--text-c": g.index - (count - 1) / 2,
              } as CSSProperties
            }
          >
            {g.text}
          </span>
        ))}
      </span>
    ),
  );
}

function Words({ tokens, effect, s }: { tokens: Token[]; effect: "mask" | "blur"; s: Settings }) {
  return tokens.map((token, k) => {
    if (token.kind === "space") return " ";
    const part = (
      <span
        key={k}
        data-text-part=""
        className={cn("inline-block", animations[effect], reduced)}
        style={{ animationDelay: ms(s.delay + token.index * s.stagger) }}
      >
        {token.text}
      </span>
    );
    if (effect === "blur") return part;
    // The clip leaves room for descenders and the letters' side bearings.
    return (
      <span key={k} className="-mx-[0.06em] -mb-[0.14em] inline-block overflow-hidden px-[0.06em] pb-[0.14em] align-top">
        {part}
      </span>
    );
  });
}

const markBar = {
  highlight: "inset-x-[-0.08em] top-[0.08em] bottom-[0.02em] rounded-[0.12em] bg-primary",
  underline: "inset-x-[-0.02em] bottom-[-0.02em] h-[0.09em] bg-primary",
  strike: "inset-x-[-0.04em] top-[52%] h-[0.08em] bg-current",
};

function Marked({ tokens, marked, s }: { tokens: Token[]; marked: Set<number>; s: Settings }) {
  let order = 0;
  return tokens.map((token, k) => {
    if (token.kind === "space") return " ";
    if (!marked.has(token.index)) return <span key={k}>{token.text}</span>;
    const delay = ms(s.delay + order++ * s.duration * 0.5);
    const joinsNext = marked.has(token.index + 1);
    const ink = s.markStyle === "highlight";
    return (
      <span
        key={k}
        data-text-marked=""
        className={cn("relative isolate inline-block", ink && "animate-text-mark-ink text-primary-foreground motion-reduce:animate-none")}
        style={ink ? { animationDelay: delay } : undefined}
      >
        <span
          data-text-part=""
          className={cn("absolute -z-10 origin-left animate-text-mark motion-reduce:animate-none", markBar[s.markStyle], joinsNext && "right-[-0.32em]")}
          style={{ animationDelay: delay }}
        />
        {token.text}
      </span>
    );
  });
}

const subscribe = () => () => {};

/** False while hydrating, so the server's full text matches the first render in the browser. */
const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

function Typed({ text, s, playing }: { text: string; s: Settings; playing: boolean }) {
  const letters = [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(text)].map((g) => g.segment);
  const still = useReducedMotion();
  const hydrated = useHydrated();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!playing || still) return;
    let i = 0;
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      i += 1;
      setShown(i);
      if (i >= letters.length) return;
      const wobble = 1 + (Math.random() * 2 - 1) * s.variance;
      const stop = /[.,!?;:]/.test(letters[i - 1]) ? s.punctuationPause : 1;
      timer = setTimeout(next, (1000 / s.speed) * wobble * stop);
    };
    timer = setTimeout(next, s.delay + 300);
    return () => clearTimeout(timer);
  }, [playing, still, letters.length, s.delay, s.speed, s.variance, s.punctuationPause, text]); // eslint-disable-line react-hooks/exhaustive-deps

  const count = !hydrated || still ? letters.length : shown;
  const done = count >= letters.length;
  return (
    <>
      <span data-text-typed="">{letters.slice(0, count).join("")}</span>
      {s.caret !== "none" && hydrated && !still ? (
        <span
          className={cn(
            "inline-block h-[1em] bg-current align-[-0.12em]",
            s.caret === "bar" ? "-mr-[2px] w-[2px]" : "-mr-[0.55em] w-[0.55em] opacity-35",
            done && "animate-text-caret",
          )}
        />
      ) : null}
      {done ? null : (
        <span data-text-rest="" className="invisible">
          {letters.slice(count).join("")}
        </span>
      )}
    </>
  );
}

const glyphSets = {
  symbols: "!<>-_\\/[]{}=+*^?#%&$@",
  letters: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ",
  binary: "01",
};

function Scrambled({ text, s, playing }: { text: string; s: Settings; playing: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const still = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || !playing || still) return;
    const letters = [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(text)].map((g) => g.segment);
    const glyphs = glyphSets[s.glyphs];
    const end = s.delay + s.scrambleTime + letters.length * s.stagger;
    const start = performance.now();
    let last = -Infinity;
    let frame = 0;
    const tick = (now: number) => {
      const t = now - start;
      if (now - last >= s.flicker || t >= end) {
        last = now;
        el.textContent = letters
          .map((c, i) => (/\s/.test(c) || t >= s.delay + s.scrambleTime + i * s.stagger ? c : glyphs[Math.floor(Math.random() * glyphs.length)]))
          .join("");
      }
      if (t < end) frame = requestAnimationFrame(tick);
      else el.textContent = text;
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      el.textContent = text;
    };
  }, [playing, still, text, s.delay, s.scrambleTime, s.stagger, s.flicker, s.glyphs]);
  return <span ref={ref}>{text}</span>;
}

type TextRevealProps = TextRevealOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * Text that arrives. Screen readers hear the text once; the animated copy is hidden from them.
 * Under reduced motion every entrance is a short fade.
 */
export function TextReveal({
  effect = "rise",
  as: Comp = "span",
  trigger = "view",
  children,
  className,
  style,
  ...rest
}: TextRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const state = useTrigger(ref, trigger);
  const own: Partial<Settings> = {};
  for (const key of Object.keys(base) as (keyof Settings)[]) {
    if (rest[key as keyof typeof rest] !== undefined) (own as Record<string, unknown>)[key] = rest[key as keyof typeof rest];
  }
  const props = Object.fromEntries(Object.entries(rest).filter(([key]) => !(key in base)));
  const s: Settings = { ...base, ...TEXT_REVEAL_DEFAULTS[effect], ...own };

  const { text, ranges } = readMarked(children);
  const tokens = splitText(text);
  const count = tokens.reduce((n, token) => (token.kind === "word" ? n + token.graphemes.length : n), 0);
  const playing = state === "playing";

  const vars = {
    "--text-duration": ms(s.duration),
    "--text-easing": effect === "pop" ? springEasing(s.bounce, s.duration) : s.easing,
    "--text-distance": `${s.distance}px`,
    "--text-blur": `${s.blur}px`,
    "--text-spread": `${s.spread}em`,
    "--text-angle": `${s.angle}deg`,
    "--text-from-scale": s.fromScale,
    "--text-softness": `${s.softness}%`,
  } as CSSProperties;

  let copy: ReactNode;
  if (letterEffects.has(effect)) copy = <Letters tokens={tokens} effect={effect as LetterEffect} s={s} count={count} />;
  else if (effect === "mask" || effect === "blur") copy = <Words tokens={tokens} effect={effect} s={s} />;
  else if (effect === "mark") copy = <Marked tokens={tokens} marked={markedWords(text, ranges)} s={s} />;
  else if (effect === "type") copy = <Typed text={text} s={s} playing={playing} />;
  else if (effect === "scramble") copy = <Scrambled text={text} s={s} playing={playing} />;
  else if (effect === "wipe")
    copy = (
      <span
        data-text-part=""
        className={cn(
          "inline-block animate-text-wipe [mask-image:linear-gradient(90deg,#000_calc(50%-var(--text-softness)/2),transparent_calc(50%+var(--text-softness)/2))] [mask-repeat:no-repeat] [mask-size:300%_100%]",
          reduced,
          "motion-reduce:[mask-image:none]",
        )}
        style={{ animationDelay: ms(s.delay) }}
      >
        {text}
      </span>
    );
  else
    copy = (
      <span className="inline-grid">
        {(["top", "bottom"] as const).map((half) => (
          <span
            key={half}
            data-text-part=""
            className={cn(
              "[grid-area:1/1] animate-text-split",
              half === "top" ? "[clip-path:inset(0_0_50%_0)]" : "[clip-path:inset(50%_0_0_0)]",
              reduced,
            )}
            style={
              {
                animationDelay: ms(s.delay + (half === "bottom" ? s.secondDelay : 0)),
                "--text-from": `${half === "top" ? -s.distance : s.distance}px`,
              } as CSSProperties
            }
          >
            {text}
          </span>
        ))}
      </span>
    );

  return (
    <Comp
      ref={ref}
      data-slot="text-reveal"
      data-effect={effect}
      data-text-state={state}
      className={cn("data-[text-state=waiting]:**:[animation-play-state:paused]", className)}
      style={{ ...vars, ...style }}
      {...props}
    >
      <Spoken text={effect === "mark" ? children : text}>{copy}</Spoken>
      {trigger === "view" ? <TextNoScript /> : null}
    </Comp>
  );
}
