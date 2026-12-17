"use client";

import { Children, isValidElement, useRef, type ComponentProps, type ElementType, type ReactNode } from "react";
import {
  bounceEase,
  gsap,
  onView,
  REDUCED,
  SplitText,
  TextNoScript,
  textEasing,
  toEase,
  useGSAP,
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
   * A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. `textEasing` from `text-motion`
   * has the named curves. Out for rise, blur, flip and random; out expo for mask, converge and split;
   * in-out for wipe and mark. Pop overshoots by `bounce` instead.
   */
  easing?: string;
  /** Pixels each part travels. Rise 12, split 60. */
  distance?: number;
  /** Pixels of blur at the start. Blur 10, random 4. */
  blur?: number;
  /** Width of the wipe's soft edge, in percent. Wipe only. @defaultValue 20 */
  softness?: number;
  /** How far letters overshoot, from 0 (none) to 1. Pop only. @defaultValue 0.4 */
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

const sec = (ms: number) => ms / 1000;
const glyphSets = {
  symbols: "!<>-_\\/[]{}=+*^?#%&$@",
  letters: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ",
  binary: "01",
};
const markBar = {
  highlight: "inset-x-[-0.08em] top-[0.08em] bottom-[0.02em] rounded-[0.12em] bg-primary",
  underline: "inset-x-[-0.02em] bottom-[-0.02em] h-[0.09em] bg-primary",
  strike: "inset-x-[-0.04em] top-[52%] h-[0.08em] bg-current",
};
const letterEffects = new Set<TextRevealEffect>(["rise", "pop", "converge", "flip", "random", "type"]);
const wordEffects = new Set<TextRevealEffect>(["mask", "blur"]);

/** Words, with each run of neighboring marked words wrapped in one span that holds one bar. */
function Marked({ text, marked, s }: { text: string; marked: Set<number>; s: Settings }) {
  const pieces: { words: string[]; marked: boolean }[] = [];
  text
    .split(/\s+/)
    .filter(Boolean)
    .forEach((word, i) => {
      const last = pieces.at(-1);
      if (last && last.marked === marked.has(i)) last.words.push(word);
      else pieces.push({ words: [word], marked: marked.has(i) });
    });
  return pieces.map((piece, k) => {
    const words = piece.words.join(" ");
    const gap = k > 0 ? " " : null;
    if (!piece.marked)
      return (
        <span key={k}>
          {gap}
          {words}
        </span>
      );
    return (
      <span key={k}>
        {gap}
        <span
          data-text-marked=""
          className={cn("relative isolate inline-block", s.markStyle === "highlight" && "text-[color-mix(in_oklch,var(--primary-foreground)_calc(var(--text-ink,1)*100%),currentColor)]")}
        >
          <span data-text-bar="" className={cn("absolute -z-10 origin-left", markBar[s.markStyle])} />
          {words}
        </span>
      </span>
    );
  });
}

/** The animation for one effect, played on the aria-hidden copy. */
function play(effect: TextRevealEffect, copy: HTMLElement, s: Settings): gsap.core.Animation | (() => void) | void {
  const ease = toEase(s.easing);
  const at = { duration: sec(s.duration), delay: sec(s.delay), ease };
  const each = sec(s.stagger);
  const pieces = (type: string, build: (split: SplitText) => gsap.core.Animation, mask?: "words") =>
    SplitText.create(copy, {
      type,
      mask,
      aria: "none",
      autoSplit: true,
      onSplit: (split) => {
        if (mask) gsap.set(split.masks, { paddingBottom: "0.14em", marginBottom: "-0.14em", paddingInline: "0.06em", marginInline: "-0.06em" });
        return build(split).eventCallback("onComplete", () => split.revert());
      },
    });

  if (effect === "rise") return void pieces("words,chars", (p) => gsap.from(p.chars, { ...at, opacity: 0, y: s.distance, stagger: each }));
  if (effect === "pop")
    return void pieces("words,chars", (p) => gsap.from(p.chars, { ...at, ease: bounceEase(s.bounce), opacity: 0, scale: s.fromScale, stagger: each }));
  if (effect === "flip")
    return void pieces("words,chars", (p) =>
      gsap.from(p.chars, { ...at, opacity: 0, rotationX: s.angle, transformOrigin: "50% 100%", transformPerspective: 600, stagger: each }),
    );
  if (effect === "random")
    return void pieces("words,chars", (p) =>
      gsap.from(p.chars, { ...at, opacity: 0, filter: `blur(${s.blur}px)`, stagger: { amount: sec(s.spread), from: "random" } }),
    );
  if (effect === "converge")
    return void pieces("words,chars", (p) => {
      const em = parseFloat(getComputedStyle(copy).fontSize) || 16;
      const center = (p.chars.length - 1) / 2;
      return gsap.from(p.chars, { ...at, opacity: 0, x: (i: number) => (i - center) * s.spread * em });
    });
  if (effect === "mask") return void pieces("words", (p) => gsap.from(p.words, { ...at, yPercent: 115, stagger: each }), "words");
  if (effect === "blur")
    return void pieces("words", (p) => gsap.from(p.words, { ...at, opacity: 0, filter: `blur(${s.blur}px)`, yPercent: 13, stagger: each }));

  if (effect === "type") {
    const caret = s.caret === "none" ? null : document.createElement("span");
    if (caret) {
      caret.setAttribute("data-text-caret", "");
      const bar = s.caret === "bar";
      Object.assign(caret.style, {
        display: "inline-block",
        height: "1em",
        verticalAlign: "-0.12em",
        background: "currentColor",
        width: bar ? "2px" : "0.55em",
        marginRight: bar ? "-2px" : "-0.55em",
        opacity: bar ? "1" : "0.35",
      });
    }
    const split = SplitText.create(copy, { type: "words,chars", aria: "none" });
    const chars = split.chars as HTMLElement[];
    gsap.set(chars, { visibility: "hidden" });
    if (caret) chars[0]?.before(caret);
    const tl = gsap.timeline({
      delay: sec(s.delay) + 0.3,
      onComplete: () => {
        split.revert();
        if (!caret) return;
        copy.append(caret);
        gsap.to(caret, { opacity: 0, duration: 0.5, repeat: -1, yoyo: true, ease: "steps(1)" });
      },
    });
    let t = 0;
    chars.forEach((char, i) => {
      tl.set(char, { visibility: "visible" }, t);
      if (caret) tl.call(() => void char.after(caret), undefined, t);
      const wobble = 1 + (Math.random() * 2 - 1) * s.variance;
      const stop = /[.,!?;:]/.test(char.textContent ?? "") ? s.punctuationPause : 1;
      if (i < chars.length - 1) t += (1 / s.speed) * wobble * stop;
    });
    return () => caret?.remove();
  }

  if (effect === "scramble") {
    const text = copy.textContent ?? "";
    const count = [...text].length;
    return gsap.to(copy, {
      duration: sec(s.scrambleTime + count * s.stagger),
      delay: sec(s.delay),
      ease: "none",
      scrambleText: { text, chars: glyphSets[s.glyphs], revealDelay: sec(s.scrambleTime), speed: 50 / s.flicker, tweenLength: false },
    });
  }

  if (effect === "wipe") {
    const edge = s.softness / 2;
    return gsap.fromTo(
      copy,
      {
        maskImage: `linear-gradient(90deg, #000 ${50 - edge}%, transparent ${50 + edge}%)`,
        maskRepeat: "no-repeat",
        maskSize: "300% 100%",
        maskPosition: "100% 0%",
      },
      { ...at, maskPosition: "0% 0%", clearProps: "maskImage,maskRepeat,maskSize,maskPosition" },
    );
  }

  if (effect === "split") {
    const [top, bottom] = copy.querySelectorAll<HTMLElement>("[data-text-half]");
    return gsap
      .timeline()
      .from(top, { ...at, opacity: 0, x: -s.distance, clearProps: "transform,opacity" }, 0)
      .from(bottom, { ...at, delay: sec(s.delay + s.secondDelay), opacity: 0, x: s.distance, clearProps: "transform,opacity" }, 0);
  }

  // mark
  const tl = gsap.timeline({ delay: sec(s.delay) });
  copy.querySelectorAll<HTMLElement>("[data-text-marked]").forEach((word, i) => {
    const bar = word.querySelector("[data-text-bar]");
    const start = i * sec(s.duration) * 0.5;
    tl.from(bar, { duration: sec(s.duration), ease, scaleX: 0, clearProps: "transform" }, start);
    if (s.markStyle === "highlight")
      tl.fromTo(word, { "--text-ink": 0 }, { "--text-ink": 1, duration: sec(s.duration), ease, clearProps: "--text-ink" }, start);
  });
  return tl;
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
  const own: Partial<Settings> = {};
  for (const key of Object.keys(base) as (keyof Settings)[]) {
    if (rest[key as keyof typeof rest] !== undefined) (own as Record<string, unknown>)[key] = rest[key as keyof typeof rest];
  }
  const props = Object.fromEntries(Object.entries(rest).filter(([key]) => !(key in base)));
  const s: Settings = { ...base, ...TEXT_REVEAL_DEFAULTS[effect], ...own };
  const { text, ranges } = readMarked(children);

  useGSAP(
    () => {
      const el = ref.current!;
      const copy = el.querySelector<HTMLElement>("[data-slot=text-copy]")!;
      const media = gsap.matchMedia();
      media.add({ still: REDUCED, moving: "(prefers-reduced-motion: no-preference)" }, (context) => {
        let cleanup: (() => void) | void;
        onView(el, trigger, () => {
          el.removeAttribute("data-text-hidden");
          if (context.conditions?.still) {
            gsap.to(el, { opacity: 1, duration: 0.2, ease: "power1.out", delay: sec(s.delay) });
            return;
          }
          gsap.set(el, { opacity: 1 });
          const result = play(effect, copy, s);
          if (typeof result === "function") cleanup = result;
        });
        return () => cleanup?.();
      });
    },
    { scope: ref, dependencies: [text, effect, trigger, JSON.stringify(s)], revertOnUpdate: true },
  );

  let copy: ReactNode = text;
  if (effect === "mark") copy = <Marked text={text} marked={markedWords(text, ranges)} s={s} />;
  else if (effect === "split")
    copy = (["top", "bottom"] as const).map((half) => (
      <span
        key={half}
        data-text-half={half}
        className={cn("[grid-area:1/1]", half === "top" ? "[clip-path:inset(0_0_50%_0)]" : "[clip-path:inset(50%_0_0_0)]")}
      >
        {text}
      </span>
    ));

  return (
    <Comp
      key={`${effect}:${text}`}
      ref={ref}
      data-slot="text-reveal"
      data-effect={effect}
      data-text-hidden=""
      className={className}
      style={{ opacity: 0, ...style }}
      {...props}
    >
      <span className="sr-only">{effect === "mark" ? children : text}</span>
      <span
        aria-hidden="true"
        data-slot="text-copy"
        className={cn(
          effect === "split" ? "inline-grid" : (effect === "wipe" || letterEffects.has(effect) || wordEffects.has(effect)) && "inline-block",
          // Split letters can't kern, so the text doesn't either: nothing jumps as it splits and joins again.
          letterEffects.has(effect) && "[font-kerning:none]",
        )}
      >
        {copy}
      </span>
      <TextNoScript />
    </Comp>
  );
}
