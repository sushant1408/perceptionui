"use client";

import { useLayoutEffect, useMemo, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import { bounceEase, gsap, onView, REDUCED, toEase, useGSAP, type Trigger } from "@/registry/perception/lib/text-motion";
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
  /** How far each digit overshoots, from 0 (none) to 1. Odometer only. @defaultValue 0 */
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

// A strong ease-out, like the odometer at bounce 0. A count is timed, so large numbers don't creep.
const countEase = "cubic-bezier(0.16, 1, 0.3, 1)";

function Odometer({ text }: { text: string }) {
  const chars = [...text];
  return (
    <span className="inline-flex h-[1em] overflow-y-clip leading-none">
      {chars.map((char, i) => {
        // Keyed from the right, so a new leading digit adds a column without rolling the others. A
        // separator never reuses a digit's column, which GSAP has already moved.
        const digit = /\d/.test(char);
        const key = `${chars.length - i}${digit ? "d" : ""}`;
        if (!digit) return <span key={key}>{char}</span>;
        return (
          <span
            key={key}
            data-number-column=""
            className="flex flex-col [transform:translateY(calc(var(--text-d)*-1em))]"
            style={{ "--text-d": char } as CSSProperties}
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
  // Keyed by content, so an inline `format` object doesn't restart a count on every render.
  const formatKey = JSON.stringify(format ?? { maximumFractionDigits: 0 });
  const formatter = useMemo(() => new Intl.NumberFormat(locale, JSON.parse(formatKey)), [locale, formatKey]);
  const text = formatter.format(value);
  // React writes the count's first number only; GSAP owns the text after that.
  const [start] = useState(from);
  const live = useRef({ still: false, started: false, shown: start });

  const write = () => {
    const out = ref.current?.querySelector("[data-number-value]");
    if (out) out.textContent = formatter.format(live.current.shown);
  };

  /** Rolls each column to its digit; columns GSAP hasn't placed yet, and any under reduced motion, go there at once. */
  const roll = () => {
    ref.current?.querySelectorAll<HTMLElement>("[data-number-column]").forEach((column, i) => {
      const yPercent = -10 * Number(column.style.getPropertyValue("--text-d"));
      if (live.current.still || !column.style.transform) gsap.set(column, { y: 0, yPercent, overwrite: true });
      else
        gsap.to(column, {
          yPercent,
          duration: duration / 1000,
          ease: bounceEase(bounce),
          delay: (i * stagger) / 1000,
          overwrite: "auto",
        });
    });
  };

  /** Counts from the number showing now to the value, landing on it exactly. */
  const count = () => {
    if (!live.current.started) return;
    write();
    if (live.current.still) {
      gsap.killTweensOf(live.current);
      live.current.shown = value;
      write();
      return;
    }
    gsap.to(live.current, {
      shown: value,
      duration: duration / 1000,
      ease: toEase(countEase),
      overwrite: "auto",
      onUpdate: write,
      onComplete: () => {
        live.current.shown = value;
        write();
      },
    });
  };

  // Triggers and media queries fire long after the render that set them up, so they call this
  // render's version, with the current value and settings.
  const play = useRef(() => {});
  useLayoutEffect(() => {
    play.current = effect === "count" ? count : roll;
  });

  useGSAP(
    () => {
      live.current.started = false;
      gsap.matchMedia().add({ still: REDUCED, moving: "(prefers-reduced-motion: no-preference)" }, (context) => {
        live.current.still = Boolean(context.conditions?.still);
        if (live.current.still) play.current();
      });
      if (effect === "count")
        onView(ref.current!, trigger, () => {
          live.current.started = true;
          play.current();
        });
    },
    { scope: ref, dependencies: [effect, trigger], revertOnUpdate: true },
  );

  useGSAP(() => play.current(), { scope: ref, dependencies: [text] });

  return (
    <span ref={ref} data-slot="number-ticker" data-effect={effect} className={cn("inline-block tabular-nums", className)} style={style} {...props}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" data-slot="text-copy">
        {effect === "count" ? (
          <span className="inline-grid">
            <span data-number-ghost="" className="invisible [grid-area:1/1]">
              {text}
            </span>
            <span data-number-value="" className="[grid-area:1/1] text-right">
              {formatter.format(start)}
            </span>
          </span>
        ) : (
          <Odometer text={text} />
        )}
      </span>
      {effect === "count" ? (
        // Without JavaScript the count never runs, so show the final value.
        <noscript>
          <style>{"[data-slot=number-ticker] [data-number-ghost]{visibility:visible!important}[data-slot=number-ticker] [data-number-value]{visibility:hidden!important}"}</style>
        </noscript>
      ) : null}
    </span>
  );
}
