"use client";

import { useLayoutEffect, useMemo, useRef, type ComponentProps, type CSSProperties } from "react";
import { bounceEase, gsap, REDUCED, TextCopy, useGSAP } from "@/registry/perception/lib/text-motion";
import { cn } from "@/registry/perception/lib/utils";

export interface OdometerOwnProps {
  /** The number to show. */
  value: number;
  /** Milliseconds each digit takes to roll. @defaultValue 900 */
  duration?: number;
  /** Milliseconds between one digit and the next. @defaultValue 40 */
  stagger?: number;
  /** How far each digit overshoots, from 0 (none) to 1. @defaultValue 0 */
  bounce?: number;
  /**
   * How the number is written, such as `{ style: "currency", currency: "EUR" }`, used as is.
   * Without one, it's grouped with no decimals.
   * @remarks `Intl.NumberFormatOptions`
   */
  format?: Intl.NumberFormatOptions;
  /** The locale it formats in. Pass your site's own; the visitor's isn't known on the server. @defaultValue "en-US" */
  locale?: string;
}

export const ODOMETER_DEFAULTS = { duration: 900, stagger: 40, bounce: 0, locale: "en-US" } as const;

function Columns({ text }: { text: string }) {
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
            className="flex flex-col self-start [transform:translateY(calc(var(--text-d)*-1em))]"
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

type OdometerProps = OdometerOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * A number whose digits roll to their new values whenever `value` changes. Digits keep one width,
 * and screen readers hear the final value. Pass `aria-live="polite"` for a number that updates
 * while people watch.
 */
export function Odometer({
  value,
  duration = ODOMETER_DEFAULTS.duration,
  stagger = ODOMETER_DEFAULTS.stagger,
  bounce = ODOMETER_DEFAULTS.bounce,
  format,
  locale = ODOMETER_DEFAULTS.locale,
  className,
  ...props
}: OdometerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  // Keyed by content, so an inline `format` object doesn't build a new formatter on every render.
  const formatKey = JSON.stringify(format ?? { maximumFractionDigits: 0 });
  const formatter = useMemo(() => new Intl.NumberFormat(locale, JSON.parse(formatKey)), [locale, formatKey]);
  const text = formatter.format(value);
  const still = useRef(false);

  /** Rolls each column to its digit; columns GSAP hasn't placed yet, and any under reduced motion, go there at once. */
  const roll = () => {
    ref.current?.querySelectorAll<HTMLElement>("[data-number-column]").forEach((column, i) => {
      const yPercent = -10 * Number(column.style.getPropertyValue("--text-d"));
      if (still.current || !column.style.transform) gsap.set(column, { y: 0, yPercent, overwrite: true });
      else gsap.to(column, { yPercent, duration: duration / 1000, ease: bounceEase(bounce), delay: (i * stagger) / 1000, overwrite: "auto" });
    });
  };

  // The media query fires long after the render that set it up, so it calls this render's roll.
  const play = useRef(roll);
  useLayoutEffect(() => {
    play.current = roll;
  });

  useGSAP(
    () => {
      gsap.matchMedia().add({ still: REDUCED, moving: "(prefers-reduced-motion: no-preference)" }, (context) => {
        still.current = Boolean(context.conditions?.still);
        if (still.current) play.current();
      });
    },
    { scope: ref },
  );

  useGSAP(() => play.current(), { scope: ref, dependencies: [text] });

  return (
    <span ref={ref} data-slot="odometer" className={cn("inline-block tabular-nums", className)} {...props}>
      <TextCopy spoken={text}>
        <Columns text={text} />
      </TextCopy>
    </span>
  );
}
