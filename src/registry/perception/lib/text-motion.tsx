"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { TextPlugin } from "gsap/TextPlugin";
import { useEffect, useState, useSyncExternalStore, type PointerEventHandler, type ReactNode, type RefObject } from "react";

if (typeof window !== "undefined") gsap.registerPlugin(useGSAP, SplitText, ScrollTrigger, TextPlugin, ScrambleTextPlugin, CustomEase);

export { gsap, ScrollTrigger, SplitText, useGSAP };

export const REDUCED = "(prefers-reduced-motion: reduce)";

const customEases = new Map<string, string>();

/** A GSAP ease name as is, or a CSS `cubic-bezier()` turned into a GSAP ease. */
export function toEase(easing: string): string {
  const bezier = /^cubic-bezier\(([^)]+)\)$/.exec(easing.trim());
  if (!bezier) return easing;
  const points = bezier[1].split(",").map((n) => Number(n.trim()));
  const key = points.join(",");
  let name = customEases.get(key);
  if (!name) {
    name = `text-${customEases.size}`;
    CustomEase.create(name, `M0,0 C${points[0]},${points[1]} ${points[2]},${points[3]} 1,1`);
    customEases.set(key, name);
  }
  return name;
}

/** GSAP has no springs: no bounce settles without overshoot, more bounce overshoots further. */
export function bounceEase(bounce: number): string {
  return bounce > 0 ? `back.out(${Math.round((1 + bounce * 3) * 100) / 100})` : "expo.out";
}

/**
 * `"mount"` plays now. `"view"` plays once, when the element's top reaches the middle of the screen
 * or half of it is in view, whichever comes first.
 */
export function onView(el: Element, trigger: Trigger, play: () => void): void {
  if (trigger === "mount") return play();
  const triggers: ScrollTrigger[] = [];
  let played = false;
  const onEnter = () => {
    if (played) return;
    played = true;
    triggers.forEach((t) => t.kill());
    play();
  };
  for (const start of ["top 50%", "center bottom"])
    triggers.push(ScrollTrigger.create({ trigger: el, start, once: true, onEnter }));
}

/** Calls `onChange` with true when any part of `el` comes on screen, and false when none of it is. */
export function whileVisible(el: Element, onChange: (visible: boolean) => void): ScrollTrigger {
  return ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top", onToggle: (self) => onChange(self.isActive) });
}

export type Grapheme = { text: string; index: number };

/** A word with its graphemes, or the whitespace between words. Indexes count words and graphemes across the whole text. */
export type Token = { kind: "word"; text: string; index: number; graphemes: Grapheme[] } | { kind: "space"; text: string };

const graphemes = (word: string) => [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(word)].map((s) => s.segment);

/** Splits text into words and whitespace, and words into graphemes, so accents and emoji stay whole. */
export function splitText(text: string): Token[] {
  const tokens: Token[] = [];
  let word = 0;
  let grapheme = 0;
  for (const part of text.split(/(\s+)/)) {
    if (!part) continue;
    if (/^\s+$/.test(part)) {
      tokens.push({ kind: "space", text: part });
      continue;
    }
    tokens.push({
      kind: "word",
      text: part,
      index: word++,
      graphemes: graphemes(part).map((g) => ({ text: g, index: grapheme++ })),
    });
  }
  return tokens;
}

export function graphemeCount(text: string): number {
  return splitText(text).reduce((n, token) => (token.kind === "word" ? n + token.graphemes.length : n), 0);
}

/** The same scattered value for an index on every render, so server and browser agree. */
export function scatter(i: number): number {
  const x = Math.sin(i * 12.9898 + 1) * 43758.5453;
  return x - Math.floor(x);
}

/** The text once for screen readers, and the animated copy hidden from them. */
export function Spoken({ text, children, className }: { text: ReactNode; children: ReactNode; className?: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" data-slot="text-copy" className={className}>
        {children}
      </span>
    </>
  );
}

export type Trigger = "view" | "mount";

/**
 * `"mount"` plays from the first paint; `"view"` plays once, when half the element is visible or,
 * for text too tall for that, once it reaches the top half of the screen.
 */
export function useTrigger(ref: RefObject<Element | null>, trigger: Trigger): "waiting" | "playing" {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (trigger !== "view" || seen || !el) return;
    const play = (entries: IntersectionObserverEntry[], minimum: number) => {
      const entry = entries[0];
      if (entry?.isIntersecting && entry.intersectionRatio >= minimum) setSeen(true);
    };
    const halfScreen = new IntersectionObserver((entries) => play(entries, 0), { rootMargin: "0px 0px -50% 0px" });
    const halfShown = new IntersectionObserver((entries) => play(entries, 0.5), { threshold: 0.5 });
    halfScreen.observe(el);
    halfShown.observe(el);
    return () => {
      halfScreen.disconnect();
      halfShown.disconnect();
    };
  }, [ref, trigger, seen]);
  return trigger === "mount" || seen ? "playing" : "waiting";
}

/** Whether any part of the element is on screen. False until measured. */
export function useOnScreen(ref: RefObject<Element | null>): boolean {
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(Boolean(entry?.isIntersecting)));
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return onScreen;
}

const onVisibility = (notify: () => void) => {
  document.addEventListener("visibilitychange", notify);
  return () => document.removeEventListener("visibilitychange", notify);
};

/** Whether the tab is showing. */
export function usePageVisible(): boolean {
  return useSyncExternalStore(
    onVisibility,
    () => document.visibilityState === "visible",
    () => true,
  );
}

const reducedQuery = "(prefers-reduced-motion: reduce)";
const onReducedMotion = (notify: () => void) => {
  const query = matchMedia(reducedQuery);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

/** The reduced-motion preference, live. False on the server. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    onReducedMotion,
    () => matchMedia(reducedQuery).matches,
    () => false,
  );
}

/**
 * Whether a loop should run: not paused, not hovered, on screen, in a visible tab, and without
 * reduced motion. Spread `hover` onto the element the pointer rests on; it calls the element's own
 * pointer handlers too.
 */
export function useRunning(
  ref: RefObject<Element | null>,
  paused: boolean,
  own: { onPointerEnter?: PointerEventHandler<HTMLSpanElement>; onPointerLeave?: PointerEventHandler<HTMLSpanElement> } = {},
) {
  const onScreen = useOnScreen(ref);
  const visible = usePageVisible();
  const still = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const hover: { onPointerEnter: PointerEventHandler<HTMLSpanElement>; onPointerLeave: PointerEventHandler<HTMLSpanElement> } = {
    onPointerEnter: (event) => {
      setHovered(true);
      own.onPointerEnter?.(event);
    },
    onPointerLeave: (event) => {
      setHovered(false);
      own.onPointerLeave?.(event);
    },
  };
  return { running: !paused && !hovered && onScreen && visible && !still, hover };
}

/**
 * A spring as a CSS `linear()` easing: no bounce settles without overshoot, more bounce overshoots
 * and rings. Sampled at 40 points over a spring stiff enough to settle within 1% by `durationMs`.
 */
export function springEasing(bounce: number, durationMs: number): string {
  const seconds = Math.max(durationMs, 1) / 1000;
  const damping = Math.min(Math.max(1 - bounce, 0.05), 1);
  // Starts where the decay envelope reaches 1% at the end, then stiffens until the last 8% holds within it.
  let natural = Math.log(100) / (damping * seconds);
  const settled = () => [0.92, 0.95, 0.975, 1].every((f) => Math.abs(1 - at(f * seconds)) <= 0.009);
  for (let i = 0; i < 40 && !settled(); i++) natural *= 1.1;
  function at(t: number) {
    if (damping >= 1) return 1 - (1 + natural * t) * Math.exp(-natural * t);
    const ringing = natural * Math.sqrt(1 - damping * damping);
    const decay = Math.exp(-damping * natural * t);
    return 1 - decay * (Math.cos(ringing * t) + ((damping * natural) / ringing) * Math.sin(ringing * t));
  }
  const points = Array.from({ length: 40 }, (_, i) => (i === 39 ? 1 : Math.round(at((i / 39) * seconds) * 1000) / 1000));
  return `linear(${points.join(", ")})`;
}

/** The named curves from the docs, as CSS easing values. */
export const textEasing = {
  out: "cubic-bezier(0.32, 0.72, 0, 1)",
  outQuart: "cubic-bezier(0.25, 1, 0.5, 1)",
  outExpo: "cubic-bezier(0.16, 1, 0.3, 1)",
  inOut: "cubic-bezier(0.65, 0, 0.35, 1)",
} as const;

const noScriptCss =
  '[data-text-hidden]{opacity:1!important}[data-text-state="waiting"],[data-text-state="waiting"] *{animation:none!important;opacity:1!important}';

/** Without JavaScript no entrance ever starts, so this shows the text as it ends. */
export function TextNoScript() {
  return (
    <noscript>
      <style>{noScriptCss}</style>
    </noscript>
  );
}
