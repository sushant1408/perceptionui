"use client";

import {
  type ComponentProps,
  type CSSProperties,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "@/registry/perception/lib/utils";

type MarqueeDirection = "left" | "right" | "up" | "down";

/** How long a pause or resume takes to ease the speed to or from a stop. */
const EASE_MS = 600;

/** The most copies a marquee lays end to end, so a box that grows with its content can't grow forever. */
const MAX_COPIES = 20;

/** Whether focus came from the keyboard. Mouse clicks focus buttons and links too, and shouldn't hold it. */
function keyboardFocus(target: EventTarget | null) {
  if (!(target instanceof Element)) return false;
  try {
    return target.matches(":focus-visible");
  } catch {
    return true;
  }
}

type MarqueeContextValue = {
  direction: MarqueeDirection;
  speed: number;
  gap: number;
  repeat?: number;
  setFade: (size: number) => void;
  /** Gives new copies the current speed and lines them up with the first. */
  sync: () => void;
};

const MarqueeContext = createContext<MarqueeContextValue | null>(null);

function useMarquee() {
  const context = useContext(MarqueeContext);
  if (!context) throw new Error("Marquee parts must be inside a <Marquee>.");
  return context;
}

const isVertical = (direction: MarqueeDirection) => direction === "up" || direction === "down";

/** Every running animation on the copies of this marquee. */
function copyAnimations(root: HTMLElement | null) {
  if (!root) return [];
  return [...root.querySelectorAll("[data-slot=marquee-copy]")].flatMap((copy) => copy.getAnimations());
}

export interface MarqueeOwnProps {
  /** Which way the content travels. */
  direction?: MarqueeDirection;
  /** Pixels per second. */
  speed?: number;
  /** Pixels between items, and between one copy of the content and the next. */
  gap?: number;
  /** Eases to a stop while the pointer is over it. Keyboard focus inside always stops it. */
  pauseOnHover?: boolean;
  /** How many copies of the content to lay end to end. By default, enough to fill the box with one to spare. */
  repeat?: number;
}

/**
 * Content that scrolls past on a loop: logos, quotes, images or text. It eases to a stop on hover
 * and on keyboard focus, and with reduced motion it stands still as a row you scroll by hand. Give it
 * an `aria-label`.
 */
function Marquee({
  direction = "left",
  speed = 40,
  gap = 32,
  pauseOnHover = true,
  repeat,
  className,
  style,
  ...props
}: MarqueeOwnProps & ComponentProps<"div">) {
  const root = useRef<HTMLDivElement>(null);
  const reasons = useRef(new Set<string>());
  const rate = useRef(1);
  const frame = useRef(0);
  const [fade, setFade] = useState(48);
  const label = props["aria-label"] ?? "";
  const labelledBy = props["aria-labelledby"];

  // Eases every copy's playbackRate toward a stop while any reason holds, or back to full speed.
  const steer = useCallback(() => {
    cancelAnimationFrame(frame.current);
    const goal = reasons.current.size > 0 ? 0 : 1;
    const from = rate.current;
    const start = performance.now();
    const tick = () => {
      const t = Math.min(1, (performance.now() - start) / EASE_MS);
      rate.current = from + (goal - from) * (1 - (1 - t) ** 3);
      for (const animation of copyAnimations(root.current)) animation.playbackRate = rate.current;
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, []);

  const hold = useCallback(
    (reason: string, on: boolean) => {
      const was = reasons.current.size > 0;
      if (on) reasons.current.add(reason);
      else reasons.current.delete(reason);
      if (was !== reasons.current.size > 0) steer();
    },
    [steer],
  );

  const sync = useCallback(() => {
    const animations = copyAnimations(root.current);
    const lead = animations[0];
    for (const animation of animations) {
      animation.playbackRate = rate.current;
      if (lead && animation !== lead && lead.currentTime !== null) animation.currentTime = lead.currentTime;
    }
  }, []);

  useEffect(() => {
    const box = root.current!;
    const enter = (event: PointerEvent) => {
      if (pauseOnHover && event.pointerType !== "touch") hold("hover", true);
    };
    const leave = () => hold("hover", false);
    const focusIn = (event: FocusEvent) => {
      if (keyboardFocus(event.target)) hold("focus", true);
    };
    const focusOut = (event: FocusEvent) => {
      if (!box.contains(event.relatedTarget as Node | null)) hold("focus", false);
    };
    box.addEventListener("pointerenter", enter);
    box.addEventListener("pointerleave", leave);
    box.addEventListener("focusin", focusIn);
    box.addEventListener("focusout", focusOut);
    if (!pauseOnHover) hold("hover", false);
    return () => {
      box.removeEventListener("pointerenter", enter);
      box.removeEventListener("pointerleave", leave);
      box.removeEventListener("focusin", focusIn);
      box.removeEventListener("focusout", focusOut);
    };
  }, [hold, pauseOnHover]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && !label && !labelledBy) {
      console.warn("Marquee: give it an aria-label, such as \"Customer logos\", so its region has a name.");
    }
  }, [label, labelledBy]);

  const context = useMemo<MarqueeContextValue>(
    () => ({ direction, speed, gap, repeat, setFade, sync }),
    [direction, speed, gap, repeat, sync],
  );

  return (
    <MarqueeContext.Provider value={context}>
      <div
        ref={root}
        role="region"
        data-slot="marquee"
        data-orientation={isVertical(direction) ? "vertical" : "horizontal"}
        style={{ "--marquee-fade": `${fade}px`, ...style } as CSSProperties}
        className={cn("group/marquee flex min-w-0 gap-2", isVertical(direction) ? "flex-col" : "items-center", className)}
        {...props}
      />
    </MarqueeContext.Provider>
  );
}

/**
 * The moving part. Write the content once: it is copied end to end so the loop has no seam, and
 * the copies are hidden from screen readers and the keyboard.
 */
function MarqueeContent({ className, style, children, ...props }: ComponentProps<"div">) {
  const { direction, speed, gap, repeat, sync } = useMarquee();
  const viewport = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState({ copies: 2, duration: undefined as string | undefined });
  const vertical = isVertical(direction);
  const copies = repeat ?? measured.copies;

  // Measures one copy and the box: the copy's length plus the gap, over the speed, is one loop.
  useLayoutEffect(() => {
    const box = viewport.current!;
    const first = box.querySelector<HTMLElement>("[data-slot=marquee-copy]")!;
    const measure = () => {
      const along = (rect: DOMRect) => (vertical ? rect.height : rect.width);
      const length = along(first.getBoundingClientRect());
      if (!length) return;
      const slot = length + gap;
      const wanted = Math.max(2, Math.ceil(along(box.getBoundingClientRect()) / slot) + 1);
      if (wanted > MAX_COPIES && process.env.NODE_ENV !== "production") {
        console.warn(`Marquee: its box grows with its content. Give it a fixed ${vertical ? "height" : "width"}, such as ${vertical ? "h-80" : "w-full"}.`);
      }
      setMeasured({
        copies: Math.min(MAX_COPIES, wanted),
        duration: `${Math.round((slot / speed) * 1000) / 1000}s`,
      });
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(first);
    observer.observe(box);
    return () => observer.disconnect();
  }, [vertical, gap, speed]);

  // New copies start their animation from zero; line them up with the first.
  useLayoutEffect(() => sync(), [copies, sync]);

  return (
    <div
      ref={viewport}
      data-slot="marquee-content"
      style={{ "--marquee-gap": `${gap}px`, "--marquee-duration": measured.duration, ...style } as CSSProperties}
      className={cn(
        "flex min-w-0 flex-1 gap-(--marquee-gap) overflow-hidden motion-reduce:overflow-auto",
        vertical
          ? "min-h-0 flex-col -mx-1 px-1 group-has-[[data-slot=marquee-fade]]/marquee:[mask-image:linear-gradient(to_bottom,transparent,black_var(--marquee-fade),black_calc(100%-var(--marquee-fade)),transparent)]"
          : "-my-1 py-1 group-has-[[data-slot=marquee-fade]]/marquee:[mask-image:linear-gradient(to_right,transparent,black_var(--marquee-fade),black_calc(100%-var(--marquee-fade)),transparent)]",
        className,
      )}
      {...props}
    >
      {Array.from({ length: copies }, (_, index) => (
        <div
          key={index}
          data-slot="marquee-copy"
          aria-hidden={index > 0 || undefined}
          inert={index > 0 || undefined}
          className={cn(
            "flex shrink-0 gap-(--marquee-gap) motion-reduce:animate-none",
            vertical ? "flex-col animate-marquee-y" : "items-center animate-marquee-x",
            (direction === "right" || direction === "down") && "[animation-direction:reverse]",
            index > 0 && "motion-reduce:hidden",
          )}
        >
          {children}
        </div>
      ))}
    </div>
  );
}

function MarqueeItem({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="marquee-item" className={cn("shrink-0", className)} {...props} />;
}

export interface MarqueeFadeOwnProps {
  /** How far, in pixels, the edges fade in from transparent. */
  size?: number;
}

/** Fades both ends of the marquee, so content arrives and leaves softly. Works over any background. */
function MarqueeFade({ size = 48 }: MarqueeFadeOwnProps) {
  const { setFade } = useMarquee();
  useLayoutEffect(() => setFade(size), [setFade, size]);
  return <span data-slot="marquee-fade" aria-hidden="true" hidden />;
}

export { Marquee, MarqueeContent, MarqueeFade, MarqueeItem };
