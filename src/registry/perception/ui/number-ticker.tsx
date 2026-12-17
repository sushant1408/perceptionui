"use client";

import { animate, motion, useMotionValue, type Transition } from "motion/react";
import { useEffect, useMemo, useRef, type ComponentProps, type CSSProperties } from "react";
import { Spoken, useReducedMotion, useTrigger, type Trigger } from "@/registry/perception/lib/text-motion";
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
  /** Milliseconds the roll or count takes: the odometer's spring settles in it, the count lands at its end. 900 for odometer, 1600 for count. */
  duration?: number;
  /** Milliseconds between one digit and the next. Odometer only. @defaultValue 40 */
  stagger?: number;
  /** How far each digit's spring overshoots, from 0 (none) to 1. Odometer only. @defaultValue 0 */
  bounce?: number;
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

const spring = (duration: number, bounce: number): Transition => ({ type: "spring", visualDuration: duration / 1000, bounce });
// A count is timed, not sprung: a spring creeps through the last digits for several times its
// duration on large numbers. This curve is a strong ease-out, like the odometer at bounce 0.
const countEasing = [0.16, 1, 0.3, 1] as const;
const tween = (duration: number): Transition => ({ duration: duration / 1000, ease: countEasing });

function Odometer({ text, transition, stagger, still }: { text: string; transition: Transition; stagger: number; still: boolean }) {
  const chars = [...text];
  let digit = 0;
  return (
    <span className="inline-flex h-[1em] overflow-y-clip leading-none">
      {chars.map((char, i) => {
        // Keyed from the right, so a new leading digit adds a column without rolling the others.
        // Remounted when reduced motion changes, so a roll in progress lands on its digit at once.
        const key = `${chars.length - i}-${still}`;
        if (!/\d/.test(char)) return <span key={key}>{char}</span>;
        const delay = still ? 0 : ((digit++ * stagger) / 1000);
        return (
          <motion.span
            key={key}
            data-number-column=""
            className="flex flex-col"
            style={{ "--text-d": char } as CSSProperties}
            initial={false}
            animate={{ y: `${-Number(char)}em` }}
            transition={still ? { duration: 0 } : { ...transition, delay }}
          >
            {"0123456789".split("").map((n) => (
              <span key={n}>{n}</span>
            ))}
          </motion.span>
        );
      })}
    </span>
  );
}

function Count({ value, from, formatter, transition, playing, still }: { value: number; from: number; formatter: Intl.NumberFormat; transition: Transition; playing: boolean; still: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useMotionValue(from);
  useEffect(
    () =>
      shown.on("change", (latest) => {
        if (ref.current) ref.current.textContent = formatter.format(latest);
      }),
    [shown, formatter],
  );
  useEffect(() => {
    const el = ref.current;
    if (!el || !playing) return;
    const land = () => {
      el.textContent = formatter.format(value);
    };
    if (still) {
      shown.jump(value);
      land();
      return;
    }
    // A new value starts a new count from where the number is now.
    const controls = animate(shown, value, { ...transition, onComplete: land });
    return () => controls.stop();
  }, [value, playing, still, transition, formatter, shown]);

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
  bounce = 0,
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
  const still = useReducedMotion();
  const transition = useMemo(() => (effect === "count" ? tween(duration) : spring(duration, bounce)), [effect, duration, bounce]);

  return (
    <span
      ref={ref}
      data-slot="number-ticker"
      data-effect={effect}
      data-text-state={state}
      className={cn("inline-block tabular-nums", className)}
      style={style}
      {...props}
    >
      <Spoken text={text}>
        {effect === "count" ? (
          <Count value={value} from={from} formatter={formatter} transition={transition} playing={state === "playing"} still={still} />
        ) : (
          <Odometer text={text} transition={transition} stagger={stagger} still={still} />
        )}
      </Spoken>
      {effect === "count" ? (
        // Without JavaScript the count never runs, so show the final value.
        <noscript>
          <style>{"[data-slot=number-ticker] [data-number-ghost]{visibility:visible!important}[data-slot=number-ticker] [data-number-value]{visibility:hidden!important}"}</style>
        </noscript>
      ) : null}
    </span>
  );
}
