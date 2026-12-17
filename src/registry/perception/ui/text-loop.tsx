"use client";

import { useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ElementType, type ReactNode } from "react";
import { splitText, Spoken, textEasing, useOnScreen, usePageVisible, useReducedMotion } from "@/registry/perception/lib/text-motion";
import { cn } from "@/registry/perception/lib/utils";

export type TextLoopEffect = "shine" | "wave" | "glitch" | "circle";

export interface TextLoopOwnProps {
  /**
   * The loop. `shine` passes a band of light over dimmed text; `wave` bobs the letters; `glitch`
   * flashes sliced, offset copies; `circle` sets the text around a slowly turning ring.
   * @remarks `"shine" | "wave" | "glitch" | "circle"`
   * @defaultValue "shine"
   */
  effect?: TextLoopEffect;
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /** Stops the loop. Wire it to a pause control when the loop sits beside text people read. @defaultValue false */
  paused?: boolean;
  /** Milliseconds the band takes to cross. Shine only. @defaultValue 1800 */
  duration?: number;
  /** Milliseconds between one pass and the next. Shine only. @defaultValue 2000 */
  rest?: number;
  /** Width of the band, in percent. Shine only. @defaultValue 12 */
  band?: number;
  /**
   * Opacity of the text under the band. Shine only. At 0.45 it suits display-size text; body-size
   * text needs 0.6 or more to stay readable.
   * @defaultValue 0.45
   */
  dim?: number;
  /** Pixels each letter travels, top to bottom. Wave only. @defaultValue 6 */
  amplitude?: number;
  /** Milliseconds for one letter to rise or fall. Wave only. @defaultValue 1400 */
  period?: number;
  /** Milliseconds between one letter and the next. Wave only. @defaultValue 60 */
  phase?: number;
  /** Milliseconds between bursts, 2000 at the least. Glitch only. @defaultValue 3000 */
  every?: number;
  /** Pixels the copies shift. Glitch only. @defaultValue 4 */
  offset?: number;
  /** Pixels from the center to the letters. Circle only. @defaultValue 72 */
  radius?: number;
  /** Milliseconds for one full turn. Circle only. @defaultValue 16000 */
  turn?: number;
  /** Pixel size of the letters. Circle only. @defaultValue 12 */
  size?: number;
  /**
   * Which way the ring turns. Circle only.
   * @remarks `"clockwise" | "counterclockwise"`
   * @defaultValue "clockwise"
   */
  direction?: "clockwise" | "counterclockwise";
  /** What sits in the middle of the ring, such as an icon. Circle only. */
  center?: ReactNode;
  /** The text. Keep a circle under about 40 characters, or the letters crowd. */
  children: string;
}

type Settings = Required<Omit<TextLoopOwnProps, "effect" | "as" | "paused" | "center" | "children">>;

const base: Settings = {
  duration: 1800,
  rest: 2000,
  band: 12,
  dim: 0.45,
  amplitude: 6,
  period: 1400,
  phase: 60,
  every: 3000,
  offset: 4,
  radius: 72,
  turn: 16000,
  size: 12,
  direction: "clockwise",
};

/** Each loop's settings, as tuned in the prototype. */
export const TEXT_LOOP_DEFAULTS: Record<TextLoopEffect, Partial<Settings>> = {
  shine: { duration: 1800, rest: 2000, band: 12, dim: 0.45 },
  wave: { amplitude: 6, period: 1400, phase: 60 },
  glitch: { every: 3000, offset: 4 },
  circle: { radius: 72, turn: 16000, size: 12, direction: "clockwise" },
};

const graphemes = (text: string) => [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(text)].map((g) => g.segment);

function Shine({ text, s, running }: { text: string; s: Settings; running: boolean }) {
  const band = useRef<HTMLSpanElement>(null);
  const animation = useRef<Animation | null>(null);
  useEffect(() => {
    const el = band.current;
    if (!el?.animate) return;
    const cycle = s.duration + s.rest;
    animation.current = el.animate(
      [
        { maskPosition: "100% 0", easing: textEasing.inOut },
        { maskPosition: "0% 0", offset: s.duration / cycle },
        { maskPosition: "0% 0" },
      ],
      { duration: cycle, iterations: Infinity },
    );
    return () => animation.current?.cancel();
  }, [s.duration, s.rest]);
  useEffect(() => {
    if (running) animation.current?.play();
    else animation.current?.pause();
  }, [running, s.duration, s.rest]);

  const still = useReducedMotion();
  return (
    <span className="inline-grid">
      <span data-text-base="" className={cn("[grid-area:1/1] opacity-(--text-dim) motion-reduce:opacity-100", still && "opacity-100")}>
        {text}
      </span>
      {still ? null : (
        <span
          ref={band}
          data-text-band=""
          className="[grid-area:1/1] [mask-image:linear-gradient(100deg,transparent_calc(50%-var(--text-band)),#000_50%,transparent_calc(50%+var(--text-band)))] [mask-position:100%_0] [mask-repeat:no-repeat] [mask-size:300%_100%] motion-reduce:hidden"
        >
          {text}
        </span>
      )}
    </span>
  );
}

function Wave({ text, s }: { text: string; s: Settings }) {
  return splitText(text).map((token, k) =>
    token.kind === "space" ? (
      " "
    ) : (
      <span key={k} className="inline-block whitespace-nowrap">
        {token.graphemes.map((g) => (
          <span
            key={g.index}
            className="inline-block animate-text-wave whitespace-pre motion-reduce:animate-none"
            // Negative delays start every letter mid-cycle, so the wave is already moving.
            style={{ animationDelay: `${(g.index - 400) * s.phase}ms` }}
          >
            {g.text}
          </span>
        ))}
      </span>
    ),
  );
}

function Glitch({ text }: { text: string }) {
  const still = useReducedMotion();
  const copy = "[grid-area:1/1] opacity-0 animate-text-glitch motion-reduce:hidden";
  return (
    <span className="inline-grid">
      <span className="[grid-area:1/1]">{text}</span>
      {still ? null : (
        <>
          <span data-text-glitch="" className={cn(copy, "text-primary")}>
            {text}
          </span>
          <span data-text-glitch="" className={cn(copy, "text-muted-foreground [animation-direction:reverse]")}>
            {text}
          </span>
        </>
      )}
    </span>
  );
}

function Circle({ text, center }: { text: string; center: ReactNode }) {
  const ring = graphemes(`${text} · `);
  return (
    <span className="relative inline-grid place-items-center align-middle">
      <span className="relative block size-[calc(var(--text-radius)*2)] animate-text-turn font-mono text-(length:--text-size) leading-none font-medium tracking-normal [animation-direction:var(--text-direction)] motion-reduce:animate-none">
        {ring.map((letter, i) => (
          <span
            key={i}
            data-text-part=""
            className="absolute top-0 left-1/2 h-(--text-radius) origin-bottom [rotate:var(--text-a)] [translate:-50%_0] whitespace-pre"
            style={{ "--text-a": `${Math.round(((i * 360) / ring.length) * 1000) / 1000}deg` } as CSSProperties}
          >
            {letter}
          </span>
        ))}
      </span>
      {center ? <span className="absolute inset-0 grid place-items-center">{center}</span> : null}
    </span>
  );
}

type TextLoopProps = TextLoopOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * Text that keeps moving. It stops while hovered, off-screen or in a hidden tab, and stands still
 * under reduced motion. Screen readers hear the text once.
 */
export function TextLoop({
  effect = "shine",
  as: Comp = "span",
  paused = false,
  center,
  children,
  className,
  style,
  onPointerEnter,
  onPointerLeave,
  ...rest
}: TextLoopProps) {
  const ref = useRef<HTMLElement>(null);
  const onScreen = useOnScreen(ref);
  const visible = usePageVisible();
  const still = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const running = !paused && !hovered && onScreen && visible && !still;

  const own: Partial<Settings> = {};
  for (const key of Object.keys(base) as (keyof Settings)[]) {
    if (rest[key as keyof typeof rest] !== undefined) (own as Record<string, unknown>)[key] = rest[key as keyof typeof rest];
  }
  const props = Object.fromEntries(Object.entries(rest).filter(([key]) => !(key in base)));
  const s: Settings = { ...base, ...TEXT_LOOP_DEFAULTS[effect], ...own };

  const vars = {
    "--text-dim": s.dim,
    "--text-band": `${s.band}%`,
    "--text-amp": `${effect === "glitch" ? s.offset : s.amplitude}px`,
    "--text-period": `${s.period}ms`,
    "--text-every": `${Math.max(s.every, 2000)}ms`,
    "--text-radius": `${s.radius}px`,
    "--text-turn": `${s.turn}ms`,
    "--text-size": `${s.size}px`,
    "--text-direction": s.direction === "clockwise" ? "normal" : "reverse",
  } as CSSProperties;

  let copy: ReactNode;
  if (effect === "shine") copy = <Shine text={children} s={s} running={running} />;
  else if (effect === "wave") copy = <Wave text={children} s={s} />;
  else if (effect === "glitch") copy = <Glitch text={children} />;
  else copy = <Circle text={children} center={center} />;

  return (
    <Comp
      ref={ref}
      data-slot="text-loop"
      data-effect={effect}
      data-running={running}
      className={cn("data-[running=false]:**:[animation-play-state:paused]", className)}
      style={{ ...vars, ...style }}
      onPointerEnter={(event: React.PointerEvent<HTMLElement>) => {
        setHovered(true);
        onPointerEnter?.(event as React.PointerEvent<HTMLSpanElement>);
      }}
      onPointerLeave={(event: React.PointerEvent<HTMLElement>) => {
        setHovered(false);
        onPointerLeave?.(event as React.PointerEvent<HTMLSpanElement>);
      }}
      {...props}
    >
      <Spoken text={children}>{copy}</Spoken>
    </Comp>
  );
}
