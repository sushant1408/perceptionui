"use client";

import { Children, isValidElement, type ComponentProps, type CSSProperties, type ElementType, type ReactNode } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, textEasing, toEase, type Trigger } from "@/registry/perception/lib/text-motion";
import { cn } from "@/registry/perception/lib/utils";

type MarkStyle = "highlight" | "underline" | "strike";

export interface MarkTextOwnProps {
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
  /** Milliseconds the mark waits after the text shows. @defaultValue 300 */
  delay?: number;
  /** Milliseconds each mark takes to draw. @defaultValue 600 */
  duration?: number;
  /**
   * How marked words are marked. Put the words in a `<mark>`; with none, the last word is marked.
   * @remarks `"highlight" | "underline" | "strike"`
   * @defaultValue "highlight"
   */
  markStyle?: MarkStyle;
  /**
   * The mark's color: any CSS color. Highlighted words turn black or white, whichever reads better
   * on it. Without one, the mark takes your theme's `primary`, and a strike the text's own color.
   */
  color?: string;
  /**
   * A GSAP ease name, like `"expo.out"`, or a CSS `cubic-bezier()`. `textEasing` from
   * `text-motion` has the named curves.
   * @defaultValue textEasing.inOut
   */
  easing?: string;
  /** The text, with the words to mark in one level of `<mark>`. */
  children: ReactNode;
}

export const MARK_TEXT_DEFAULTS = { delay: 300, duration: 600, markStyle: "highlight", easing: textEasing.inOut } as const;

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

const markBar = {
  highlight: "inset-x-[-0.08em] top-[0.08em] bottom-[0.02em] rounded-[0.12em] bg-primary",
  underline: "inset-x-[-0.02em] bottom-[-0.02em] h-[0.09em] bg-primary",
  strike: "inset-x-[-0.04em] top-[52%] h-[0.08em] bg-current",
};

/** Black or white, whichever has more contrast on a color. CSS works it out, so it follows a theme switch. */
const inkOn = (color: string) => `oklch(from ${color} clamp(0, (0.57 - l) * 1000, 1) 0 0)`;

/** Words, with each run of neighboring marked words wrapped in one span that holds one bar. */
function Marked({ text, marked, markStyle, color }: { text: string; marked: Set<number>; markStyle: MarkStyle; color?: string }) {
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
          className={cn("relative isolate inline-block", markStyle === "highlight" && "text-[color-mix(in_oklch,var(--text-mark-ink,var(--primary-foreground))_calc(var(--text-ink,1)*100%),currentColor)]")}
          style={color && markStyle === "highlight" ? ({ "--text-mark-ink": inkOn(color) } as CSSProperties) : undefined}
        >
          <span data-text-bar="" className={cn("absolute -z-10 origin-left", markBar[markStyle])} style={color ? { background: color } : undefined} />
          {words}
        </span>
      </span>
    );
  });
}

type MarkTextProps = MarkTextOwnProps & Omit<ComponentProps<"span">, "children" | "color">;

/**
 * Text that marks some of its words with a highlight, an underline or a strike, drawn across after
 * it arrives, in your theme's `primary` or a `color`. Under reduced motion it fades in.
 */
export function MarkText({
  delay = MARK_TEXT_DEFAULTS.delay,
  duration = MARK_TEXT_DEFAULTS.duration,
  markStyle = MARK_TEXT_DEFAULTS.markStyle,
  easing = MARK_TEXT_DEFAULTS.easing,
  color,
  children,
  ...props
}: MarkTextProps) {
  const { text, ranges } = readMarked(children);
  return (
    <TextEntrance
      slot="mark-text"
      text={text}
      spoken={children}
      // A new mark plays again, even when the text around it stays the same.
      settings={{ delay, duration, markStyle, easing, ranges }}
      play={(copy) => {
        // The sentence shows at once; only the mark waits out the delay.
        const tl = gsap.timeline({ delay: delay / 1000 });
        copy.querySelectorAll<HTMLElement>("[data-text-marked]").forEach((run, i) => {
          const start = (i * duration) / 2000;
          const at = { duration: duration / 1000, ease: toEase(easing) };
          tl.from(run.querySelector("[data-text-bar]"), { ...at, scaleX: 0, clearProps: "transform" }, start);
          if (markStyle === "highlight") tl.fromTo(run, { "--text-ink": 0 }, { ...at, "--text-ink": 1, clearProps: "--text-ink" }, start);
        });
        return tl;
      }}
      {...props}
    >
      <Marked text={text} marked={markedWords(text, ranges)} markStyle={markStyle} color={color} />
    </TextEntrance>
  );
}
