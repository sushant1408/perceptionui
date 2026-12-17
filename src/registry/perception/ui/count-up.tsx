"use client";

import { useLayoutEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { gsap, onView, REDUCED, TextCopy, toEase, useGSAP, type Trigger } from "@/registry/perception/lib/text-motion";
import { cn } from "@/registry/perception/lib/utils";

export interface CountUpOwnProps {
  /** The number to show. */
  value: number;
  /** Where the count starts. @defaultValue 0 */
  from?: number;
  /** Milliseconds the count takes, however large the number. @defaultValue 1600 */
  duration?: number;
  /**
   * How the number is written, such as `{ style: "currency", currency: "EUR" }`, used as is.
   * Without one, it's grouped with no decimals.
   * @remarks `Intl.NumberFormatOptions`
   */
  format?: Intl.NumberFormatOptions;
  /** The locale it formats in. Pass your site's own; the visitor's isn't known on the server. @defaultValue "en-US" */
  locale?: string;
  /**
   * When the count plays. `"view"` waits until half of it is on screen; `"mount"` plays as soon as
   * the page paints.
   * @remarks `"view" | "mount"`
   * @defaultValue "view"
   */
  trigger?: Trigger;
}

export const COUNT_UP_DEFAULTS = { from: 0, duration: 1600, locale: "en-US" } as const;

// A strong ease-out. The count is timed, so large numbers don't creep.
const countEase = "cubic-bezier(0.16, 1, 0.3, 1)";

type CountUpProps = CountUpOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * A number that counts up from `from` when it plays, and from the number showing whenever `value`
 * changes. The final value holds the width, and screen readers hear it. Pass `aria-live="polite"`
 * for a number that updates while people watch.
 */
export function CountUp({
  value,
  from = COUNT_UP_DEFAULTS.from,
  duration = COUNT_UP_DEFAULTS.duration,
  format,
  locale = COUNT_UP_DEFAULTS.locale,
  trigger = "view",
  className,
  ...props
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  // Keyed by content, so an inline `format` object doesn't restart the count on every render.
  const formatKey = JSON.stringify(format ?? { maximumFractionDigits: 0 });
  const formatter = useMemo(() => new Intl.NumberFormat(locale, JSON.parse(formatKey)), [locale, formatKey]);
  const text = formatter.format(value);
  // React writes the first number only; GSAP owns the text after that.
  const [start] = useState(from);
  const live = useRef({ still: false, started: false, shown: start });

  const write = () => {
    const out = ref.current?.querySelector("[data-number-value]");
    if (out) out.textContent = formatter.format(live.current.shown);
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
  // render's count, with the current value and settings.
  const play = useRef(count);
  useLayoutEffect(() => {
    play.current = count;
  });

  useGSAP(
    () => {
      live.current.started = false;
      gsap.matchMedia().add({ still: REDUCED, moving: "(prefers-reduced-motion: no-preference)" }, (context) => {
        live.current.still = Boolean(context.conditions?.still);
        if (live.current.still) play.current();
      });
      onView(ref.current!, trigger, () => {
        live.current.started = true;
        play.current();
      });
    },
    { scope: ref, dependencies: [trigger], revertOnUpdate: true },
  );

  useGSAP(() => play.current(), { scope: ref, dependencies: [text] });

  return (
    <span ref={ref} data-slot="count-up" className={cn("inline-block tabular-nums", className)} {...props}>
      <TextCopy spoken={text}>
        <span className="inline-grid">
          <span data-number-ghost="" className="invisible [grid-area:1/1]">
            {text}
          </span>
          <span data-number-value="" className="[grid-area:1/1] text-right">
            {formatter.format(start)}
          </span>
        </span>
      </TextCopy>
      {/* Without JavaScript the count never runs, so show the final value. */}
      <noscript>
        <style>{"[data-slot=count-up] [data-number-ghost]{visibility:visible!important}[data-slot=count-up] [data-number-value]{visibility:hidden!important}"}</style>
      </noscript>
    </span>
  );
}
