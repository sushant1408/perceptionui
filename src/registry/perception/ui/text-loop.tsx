"use client";

import { useEffect, useRef, type ComponentProps, type CSSProperties, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, textEasing, toEase, useGSAP, whileVisible } from "@/registry/perception/lib/text-motion";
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
const sec = (ms: number) => ms / 1000;

/** The glitch's five slices, as fractions of one burst cycle. */
const slices = [
  { at: 0, clipPath: "inset(10% 0% 70% 0%)", x: -1 },
  { at: 0.015, clipPath: "inset(55% 0% 20% 0%)", x: 1 },
  { at: 0.03, clipPath: "inset(30% 0% 45% 0%)", x: -0.5 },
  { at: 0.045, clipPath: "inset(75% 0% 5% 0%)", x: 1 },
  { at: 0.06, clipPath: "inset(0% 0% 85% 0%)", x: -1 },
];

/** One repeating timeline for the loop. */
function loop(effect: TextLoopEffect, copy: HTMLElement, s: Settings): gsap.core.Timeline {
  if (effect === "shine")
    return gsap
      .timeline({ repeat: -1, repeatDelay: sec(s.rest) })
      .fromTo(
        copy.querySelector("[data-text-band]"),
        { maskPosition: "100% 0%" },
        { maskPosition: "0% 0%", duration: sec(s.duration), ease: toEase(textEasing.inOut) },
      );

  if (effect === "wave") {
    const { chars } = SplitText.create(copy, { type: "words,chars", aria: "none" });
    const tl = gsap.timeline();
    chars.forEach((char, i) =>
      tl.fromTo(
        char,
        { y: s.amplitude / 2 },
        { y: -s.amplitude / 2, duration: sec(s.period), ease: "sine.inOut", repeat: -1, yoyo: true },
        i * sec(s.phase),
      ),
    );
    // Start with every letter already moving.
    return tl.time(chars.length * sec(s.phase) + sec(s.period) * 2);
  }

  if (effect === "glitch") {
    const every = sec(Math.max(s.every, 2000));
    const [first, second] = copy.querySelectorAll("[data-text-glitch]");
    const tl = gsap.timeline({ repeat: -1 });
    for (const slice of slices) {
      tl.set(first, { opacity: 1, clipPath: slice.clipPath, x: slice.x * s.offset }, slice.at * every);
      // The second copy runs the burst backwards, just before the next one starts.
      tl.set(second, { opacity: 1, clipPath: slice.clipPath, x: slice.x * s.offset }, every * (1 - slice.at - 0.02));
    }
    return tl.set(first, { opacity: 0 }, 0.08 * every).set(second, { opacity: 0 }, every);
  }

  return gsap
    .timeline({ repeat: -1 })
    .to(copy.querySelector("[data-text-ring]"), { rotation: s.direction === "clockwise" ? 360 : -360, duration: sec(s.turn), ease: "none" });
}

function Shine({ text }: { text: string }) {
  return (
    <span className="inline-grid">
      <span data-text-base="" className="[grid-area:1/1] opacity-(--text-dim) motion-reduce:opacity-100">
        {text}
      </span>
      <span
        data-text-band=""
        className="[grid-area:1/1] [mask-image:linear-gradient(100deg,transparent_calc(50%-var(--text-band)),#000_50%,transparent_calc(50%+var(--text-band)))] [mask-position:100%_0] [mask-repeat:no-repeat] [mask-size:300%_100%] motion-reduce:hidden"
      >
        {text}
      </span>
    </span>
  );
}

function Glitch({ text }: { text: string }) {
  // A stopped loop holds its current frame, which may be a shifted slice, so the copies hide while stopped.
  const copy = "[grid-area:1/1] opacity-0 motion-reduce:hidden in-[[data-slot=text-loop][data-running=false]]:invisible";
  return (
    <span className="inline-grid">
      <span className="[grid-area:1/1]">{text}</span>
      <span data-text-glitch="" className={cn(copy, "text-primary")}>
        {text}
      </span>
      <span data-text-glitch="" className={cn(copy, "text-muted-foreground")}>
        {text}
      </span>
    </span>
  );
}

function Circle({ text }: { text: string }) {
  const ring = graphemes(`${text} · `);
  return (
    <span className="relative inline-grid place-items-center align-middle">
      <span
        data-text-ring=""
        className="relative block size-[calc(var(--text-radius)*2)] font-mono text-(length:--text-size) leading-none font-medium tracking-normal"
      >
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
    </span>
  );
}

type TextLoopProps = TextLoopOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * Text that keeps moving. It stops while hovered, off-screen or `paused`, and stands still under
 * reduced motion. Screen readers hear the text once.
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
  const live = useRef({ visible: false, hovered: false, paused, loop: undefined as gsap.core.Timeline | undefined });

  const own: Partial<Settings> = {};
  for (const key of Object.keys(base) as (keyof Settings)[]) {
    if (rest[key as keyof typeof rest] !== undefined) (own as Record<string, unknown>)[key] = rest[key as keyof typeof rest];
  }
  const props = Object.fromEntries(Object.entries(rest).filter(([key]) => !(key in base)));
  const s: Settings = { ...base, ...TEXT_LOOP_DEFAULTS[effect], ...own };

  /** Plays the loop only while it is on screen, not hovered and not paused. */
  const sync = () => {
    const { visible, hovered, paused, loop } = live.current;
    const running = Boolean(loop) && visible && !hovered && !paused;
    loop?.paused(!running);
    ref.current?.setAttribute("data-running", String(running));
  };

  useEffect(() => {
    live.current.paused = paused;
    sync();
  });

  useGSAP(
    () => {
      const el = ref.current!;
      const copy = el.querySelector<HTMLElement>("[data-slot=text-copy]")!;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        live.current.loop = loop(effect, copy, s);
        whileVisible(el, (visible) => {
          live.current.visible = visible;
          sync();
        });
        sync();
        return () => {
          live.current.loop = undefined;
          sync();
        };
      });
    },
    { scope: ref, dependencies: [effect, children, JSON.stringify(s)], revertOnUpdate: true },
  );

  const vars = {
    "--text-dim": s.dim,
    "--text-band": `${s.band}%`,
    "--text-radius": `${s.radius}px`,
    "--text-size": `${s.size}px`,
  } as CSSProperties;

  let copy: ReactNode = children;
  if (effect === "shine") copy = <Shine text={children} />;
  else if (effect === "glitch") copy = <Glitch text={children} />;
  else if (effect === "circle") copy = <Circle text={children} />;
  const spoken = (
    <>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true" data-slot="text-copy" className={cn(effect === "wave" && "inline-block [font-kerning:none]")}>
        {copy}
      </span>
    </>
  );

  return (
    <Comp
      key={`${effect}:${children}`}
      ref={ref}
      data-slot="text-loop"
      data-effect={effect}
      data-running="false"
      className={className}
      style={{ ...vars, ...style }}
      {...props}
      onPointerEnter={(event: React.PointerEvent<HTMLElement>) => {
        live.current.hovered = true;
        sync();
        onPointerEnter?.(event as React.PointerEvent<HTMLSpanElement>);
      }}
      onPointerLeave={(event: React.PointerEvent<HTMLElement>) => {
        live.current.hovered = false;
        sync();
        onPointerLeave?.(event as React.PointerEvent<HTMLSpanElement>);
      }}
    >
      {effect === "circle" && center ? (
        // The center sits beside the hidden copy, so a link or button in it stays readable.
        <span className="relative inline-grid place-items-center align-middle">
          {spoken}
          <span className="absolute inset-0 grid place-items-center">{center}</span>
        </span>
      ) : (
        spoken
      )}
    </Comp>
  );
}
