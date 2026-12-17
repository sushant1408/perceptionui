"use client";

import { useEffect, useMemo, useRef, type ComponentProps, type CSSProperties } from "react";
import { Spoken, textEasing, useReducedMotion, useTrigger, type Trigger } from "@/registry/perception/lib/text-motion";
import { cn } from "@/registry/perception/lib/utils";

export interface NumberTickerOwnProps {
  /** The number to show. */
  value: number;
  /**
   * `odometer` rolls each digit to its new value whenever `value` changes. `count` climbs from
   * `from` when it plays, and from the current number whenever `value` changes.
   * @remarks `"odometer" | "count"`
   * @defaultValue "odometer"
   */
  effect?: "odometer" | "count";
  /** Where a count starts. Count only. @defaultValue 0 */
  from?: number;
  /** Milliseconds the roll or count takes. 900 for odometer, 1600 for count. */
  duration?: number;
  /** Milliseconds between one digit and the next. Odometer only. @defaultValue 40 */
  stagger?: number;
  /** Any CSS easing. `textEasing` from `text-motion` has the named curves. @defaultValue textEasing.outExpo */
  easing?: string;
  /**
   * How the number is written, such as `{ style: "currency", currency: "EUR" }`, used as is.
   * Without one, it's grouped with no decimals.
   * @remarks `Intl.NumberFormatOptions`
   */
  format?: Intl.NumberFormatOptions;
  /** The locale it formats in. Pass your site's own; the visitor's isn't known on the server. @defaultValue "en-US" */
  locale?: string;
  /**
   * When a count plays. `"view"` waits until half of it is on screen; `"mount"` plays as soon as
   * the page paints. Count only.
   * @remarks `"view" | "mount"`
   * @defaultValue "view"
   */
  trigger?: Trigger;
}

// The named easings as functions of time, for the count, which steps the number itself.
const curves: Record<string, (t: number) => number> = {
  [textEasing.out]: (t) => 1 - Math.pow(1 - t, 3.2),
  [textEasing.outQuart]: (t) => 1 - Math.pow(1 - t, 4),
  [textEasing.outExpo]: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  [textEasing.inOut]: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  linear: (t) => t,
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

function Odometer({ text }: { text: string }) {
  const chars = [...text];
  let digit = 0;
  return (
    <span className="inline-flex h-[1em] overflow-y-clip leading-none">
      {chars.map((char, i) => {
        // Keyed from the right, so a new leading digit adds a column without rolling the others.
        const key = chars.length - i;
        if (!/\d/.test(char)) return <span key={key}>{char}</span>;
        return (
          <span
            key={key}
            data-number-column=""
            className="flex translate-y-[calc(var(--text-d)*-1em)] flex-col transition-[translate] delay-[calc(var(--text-i)*var(--text-stagger))] duration-(--text-duration) ease-(--text-easing) motion-reduce:transition-none"
            style={{ "--text-d": char, "--text-i": digit++ } as CSSProperties}
          >
            {"0123456789".split("").map((n) => (
              <span key={n}>{n}</span>
            ))}
          </span>
        );
      })}
    </span>
  );
}

function Count({ value, from, formatter, duration, easing, playing }: { value: number; from: number; formatter: Intl.NumberFormat; duration: number; easing: string; playing: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const current = useRef(from);
  const still = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || !playing) return;
    const start = current.current;
    if (still || start === value) {
      current.current = value;
      el.textContent = formatter.format(value);
      return;
    }
    const curve = curves[easing] ?? easeOutCubic;
    const began = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - began) / duration);
      current.current = start + (value - start) * curve(t);
      el.textContent = formatter.format(t === 1 ? value : current.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, playing, still, duration, easing, formatter]);

  return (
    <span className="inline-grid">
      <span data-number-ghost="" className="invisible [grid-area:1/1]">
        {formatter.format(value)}
      </span>
      <span ref={ref} data-number-value="" className="[grid-area:1/1] text-right">
        {formatter.format(from)}
      </span>
    </span>
  );
}

type NumberTickerProps = NumberTickerOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * A number that rolls or counts to its value. Digits keep one width, and screen readers hear the
 * final value. Pass `aria-live="polite"` for a number that updates while people watch.
 */
export function NumberTicker({
  value,
  effect = "odometer",
  from = 0,
  duration = effect === "count" ? 1600 : 900,
  stagger = 40,
  easing = textEasing.outExpo,
  format,
  locale = "en-US",
  trigger = "view",
  className,
  style,
  ...props
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const state = useTrigger(ref, effect === "count" ? trigger : "mount");
  // Keyed by content, so an inline `format` object doesn't restart a count on every render.
  const formatKey = JSON.stringify(format ?? { maximumFractionDigits: 0 });
  const formatter = useMemo(() => new Intl.NumberFormat(locale, JSON.parse(formatKey)), [locale, formatKey]);
  const text = formatter.format(value);

  return (
    <span
      ref={ref}
      data-slot="number-ticker"
      data-effect={effect}
      data-text-state={state}
      className={cn("inline-block tabular-nums", className)}
      style={{ "--text-duration": `${duration}ms`, "--text-stagger": `${stagger}ms`, "--text-easing": easing, ...style } as CSSProperties}
      {...props}
    >
      <Spoken text={text}>
        {effect === "count" ? (
          <Count value={value} from={from} formatter={formatter} duration={duration} easing={easing} playing={state === "playing"} />
        ) : (
          <Odometer text={text} />
        )}
      </Spoken>
      {effect === "count" && trigger === "view" ? (
        // Without JavaScript the count never runs, so show the final value.
        <noscript>
          <style>{"[data-slot=number-ticker] [data-number-ghost]{visibility:visible!important}[data-slot=number-ticker] [data-number-value]{visibility:hidden!important}"}</style>
        </noscript>
      ) : null}
    </span>
  );
}
