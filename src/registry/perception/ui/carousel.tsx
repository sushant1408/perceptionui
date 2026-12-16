"use client";

import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react";
import { WheelGesturesPlugin } from "embla-carousel-wheel-gestures";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type KeyboardEvent,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { cn } from "@/registry/perception/lib/utils";
import { Button } from "@/registry/perception/ui/button";

type CarouselApi = UseEmblaCarouselType[1];
type CarouselOptions = Parameters<typeof useEmblaCarousel>[0];
type CarouselPlugins = Parameters<typeof useEmblaCarousel>[1];

export interface CarouselOwnProps {
  /** Embla's options, such as `loop` and `align`. */
  opts?: CarouselOptions;
  /** Embla plugins. */
  plugins?: CarouselPlugins;
  /** Which way the slides run. */
  orientation?: "horizontal" | "vertical";
  /** Receives Embla's API once the carousel mounts, to read or drive it from outside. */
  setApi?: (api: CarouselApi) => void;
  /**
   * Moves to the next slide after this many milliseconds. Pointing at the carousel, focus inside
   * it, `CarouselPause`, a hidden tab and reduced motion all hold the wait where it is.
   */
  autoplay?: number;
  /**
   * Moves the slides with a trackpad swipe or Shift and the mouse wheel, along the way they run.
   * Scrolling the other way still scrolls the page, and pushing past either end hands it back.
   */
  wheel?: boolean;
}

type CarouselContextValue = {
  carouselRef: UseEmblaCarouselType[0];
  api: CarouselApi;
  orientation: "horizontal" | "vertical";
  autoplay?: number;
  selected: number;
  count: number;
  canScrollPrev: boolean;
  canScrollNext: boolean;
  scrollPrev: () => void;
  scrollNext: () => void;
  scrollTo: (index: number) => void;
  paused: boolean;
  togglePaused: () => void;
};

/** The longest step one animation frame adds to autoplay's wait. */
const MAX_FRAME_MS = 100;

/** Whether focus came from the keyboard. */
function keyboardFocus(target: EventTarget | null) {
  if (!(target instanceof Element)) return false;
  try {
    return target.matches(":focus-visible");
  } catch {
    return true;
  }
}

const CarouselContext = createContext<CarouselContextValue | null>(null);

/** The carousel's state and controls, for parts you build yourself. */
function useCarousel() {
  const context = useContext(CarouselContext);
  if (!context) throw new Error("useCarousel must be used inside a <Carousel>.");
  return context;
}

const reducedQuery = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (onChange: () => void) => {
  const query = window.matchMedia(reducedQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const useReducedMotion = () =>
  useSyncExternalStore(subscribeReduced, () => window.matchMedia(reducedQuery).matches, () => false);

/** Slides you move through with buttons, swipes, dots or the arrow keys. Give it an `aria-label`. */
function Carousel({
  opts,
  plugins,
  orientation = "horizontal",
  setApi,
  autoplay,
  wheel = false,
  className,
  children,
  ...props
}: CarouselOwnProps & ComponentProps<"div">) {
  const allPlugins = useMemo(() => (wheel ? [...(plugins ?? []), WheelGesturesPlugin()] : plugins), [plugins, wheel]);
  const [carouselRef, api] = useEmblaCarousel({ duration: 25, ...opts, axis: orientation === "horizontal" ? "x" : "y" }, allPlugins);
  const [view, setView] = useState({ selected: 0, count: 0, canScrollPrev: false, canScrollNext: false });
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const elapsed = useRef(0);
  const holds = useRef({ hover: false, focus: false });

  const restart = useCallback(() => {
    elapsed.current = 0;
    root.current?.style.setProperty("--carousel-progress", "0");
  }, []);

  const onSelect = useCallback(
    (api: NonNullable<CarouselApi>) => {
      const slides = api.slideNodes();
      slides.forEach((slide, index) => slide.setAttribute("aria-label", `${index + 1} of ${slides.length}`));
      setView({
        selected: api.selectedScrollSnap(),
        count: api.scrollSnapList().length,
        canScrollPrev: api.canScrollPrev(),
        canScrollNext: api.canScrollNext(),
      });
      restart();
    },
    [restart],
  );

  useEffect(() => {
    if (!api) return;
    setApi?.(api);
    // Reads Embla's starting slide once it exists; later changes arrive through its events.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    onSelect(api);
    api.on("reInit", onSelect).on("select", onSelect);
    return () => {
      api.off("reInit", onSelect).off("select", onSelect);
    };
  }, [api, onSelect, setApi]);

  // Pointer and focus holds, read by the autoplay timer each frame.
  useEffect(() => {
    const box = root.current!;
    const enter = (event: PointerEvent) => {
      if (event.pointerType !== "touch") holds.current.hover = true;
    };
    const leave = () => (holds.current.hover = false);
    // Only keyboard focus holds it: a mouse click focuses the dot or arrow it lands on, too.
    const focusIn = (event: FocusEvent) => {
      if (keyboardFocus(event.target)) holds.current.focus = true;
    };
    const focusOut = (event: FocusEvent) => {
      if (!box.contains(event.relatedTarget as Node | null)) holds.current.focus = false;
    };
    box.addEventListener("pointerenter", enter);
    box.addEventListener("pointerleave", leave);
    box.addEventListener("focusin", focusIn);
    box.addEventListener("focusout", focusOut);
    return () => {
      box.removeEventListener("pointerenter", enter);
      box.removeEventListener("pointerleave", leave);
      box.removeEventListener("focusin", focusIn);
      box.removeEventListener("focusout", focusOut);
    };
  }, []);

  // Counts only while nothing holds it, so a pause keeps the fill where it is and resuming continues.
  useEffect(() => {
    if (!api || !autoplay) return;
    const box = root.current!;
    let frame = 0;
    let last = performance.now();
    const tick = () => {
      const now = performance.now();
      const held = paused || reduced || document.hidden || holds.current.hover || holds.current.focus;
      // A hidden tab runs no frames, so the first frame back would count all the time away.
      if (!held) elapsed.current += Math.min(now - last, MAX_FRAME_MS);
      last = now;
      if (elapsed.current >= autoplay) {
        restart();
        if (api.canScrollNext()) api.scrollNext();
        else api.scrollTo(0);
      }
      box.style.setProperty("--carousel-progress", String(Math.min(1, elapsed.current / autoplay)));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [api, autoplay, paused, reduced, restart]);

  // With reduced motion, slides change at once instead of gliding.
  const scrollPrev = useCallback(() => api?.scrollPrev(reduced), [api, reduced]);
  const scrollNext = useCallback(() => api?.scrollNext(reduced), [api, reduced]);
  const scrollTo = useCallback((index: number) => api?.scrollTo(index, reduced), [api, reduced]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("input, textarea, select, [contenteditable=true]")) return;
    const [back, forward] = orientation === "horizontal" ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
    if (event.key === back) {
      event.preventDefault();
      scrollPrev();
    } else if (event.key === forward) {
      event.preventDefault();
      scrollNext();
    }
  };

  const context = useMemo<CarouselContextValue>(
    () => ({
      carouselRef,
      api,
      orientation,
      autoplay,
      ...view,
      scrollPrev,
      scrollNext,
      scrollTo,
      paused,
      // Pressing Play is the clearest wish to resume, so it also lifts the hold of focus on the button.
      togglePaused: () =>
        setPaused((was) => {
          if (was) holds.current.focus = false;
          return !was;
        }),
    }),
    [carouselRef, api, orientation, autoplay, view, scrollPrev, scrollNext, scrollTo, paused],
  );

  return (
    <CarouselContext.Provider value={context}>
      <div
        ref={root}
        role="region"
        aria-roledescription="carousel"
        data-slot="carousel"
        data-orientation={orientation}
        onKeyDownCapture={onKeyDown}
        className={cn("relative", className)}
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  );
}

/** The track. 4px of room inside the clip, pulled back out, keeps a slide's ring and focus glow whole. */
function CarouselContent({ className, ...props }: ComponentProps<"div">) {
  const { carouselRef, orientation } = useCarousel();
  return (
    <div
      ref={carouselRef}
      data-slot="carousel-content"
      // 4px of room across the slides for rings, and 2px along them: enough for a slide's border while
      // the glide settles a fraction of a pixel off, too little to show a neighbour 3px or more away.
      className={cn("overflow-hidden", orientation === "horizontal" ? "-mx-0.5 -my-1 px-0.5 py-1" : "-mx-1 -my-0.5 px-1 py-0.5")}
    >
      <div className={cn("flex", orientation === "horizontal" ? "-ms-4 touch-pan-y" : "-mt-4 flex-col touch-pan-x", className)} {...props} />
    </div>
  );
}

function CarouselItem({ className, ...props }: ComponentProps<"div">) {
  const { orientation } = useCarousel();
  return (
    <div
      role="group"
      aria-roledescription="slide"
      data-slot="carousel-item"
      className={cn("min-w-0 shrink-0 grow-0 basis-full", orientation === "horizontal" ? "ps-4" : "pt-4", className)}
      {...props}
    />
  );
}

function CarouselPrevious({ className, variant = "outline", size = "icon-sm", onClick, ...props }: ComponentProps<typeof Button>) {
  const { orientation, scrollPrev, canScrollPrev } = useCarousel();
  return (
    <Button
      data-slot="carousel-previous"
      variant={variant}
      size={size}
      aria-label="Previous slide"
      disabled={!canScrollPrev}
      onClick={(event) => {
        onClick?.(event);
        scrollPrev();
      }}
      className={cn(
        "absolute",
        orientation === "horizontal" ? "top-1/2 -left-12 -translate-y-1/2" : "-top-12 left-1/2 -translate-x-1/2 rotate-90",
        className,
      )}
      {...props}
    >
      <ChevronLeft />
    </Button>
  );
}

function CarouselNext({ className, variant = "outline", size = "icon-sm", onClick, ...props }: ComponentProps<typeof Button>) {
  const { orientation, scrollNext, canScrollNext } = useCarousel();
  return (
    <Button
      data-slot="carousel-next"
      variant={variant}
      size={size}
      aria-label="Next slide"
      disabled={!canScrollNext}
      onClick={(event) => {
        onClick?.(event);
        scrollNext();
      }}
      className={cn(
        "absolute",
        orientation === "horizontal" ? "top-1/2 -right-12 -translate-y-1/2" : "-bottom-12 left-1/2 -translate-x-1/2 rotate-90",
        className,
      )}
      {...props}
    >
      <ChevronRight />
    </Button>
  );
}

/**
 * One dot per slide. With `autoplay`, the current dot is a pill that fills while the slide waits.
 * The row keeps its height before the slides are counted, so nothing shifts as the dots appear.
 */
function CarouselDots({ className, ...props }: ComponentProps<"div">) {
  const { count, selected, scrollTo, autoplay } = useCarousel();
  return (
    <div data-slot="carousel-dots" className={cn("flex h-6 items-center justify-center", className)} {...props}>
      {Array.from({ length: count }, (_, index) => {
        const current = index === selected;
        return (
          <button
            key={index}
            type="button"
            data-slot="carousel-dot"
            aria-label={`Go to slide ${index + 1} of ${count}`}
            aria-current={current || undefined}
            onClick={() => scrollTo(index)}
            className="group/dot flex h-6 touch-manipulation items-center justify-center rounded-full px-1 outline-1 -outline-offset-1 outline-transparent transition-[outline-color,box-shadow] duration-150 ease-out focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20 pointer-coarse:h-11 pointer-coarse:px-[19px]"
          >
            <span
              data-slot="carousel-dot-indicator"
              className={cn(
                "relative h-1.5 overflow-hidden rounded-full bg-foreground/20 transition-[width,background-color] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover/dot:bg-foreground/40 motion-reduce:transition-none",
                current && autoplay ? "w-6" : "w-1.5",
                current && !autoplay && "bg-foreground group-hover/dot:bg-foreground",
              )}
            >
              {autoplay ? (
                <span
                  data-slot="carousel-dot-fill"
                  className={cn(
                    "absolute inset-0 origin-left bg-foreground transition-opacity duration-300 ease-out motion-reduce:transition-none",
                    current ? "scale-x-[var(--carousel-progress,0)] opacity-100" : "scale-x-100 opacity-0",
                  )}
                />
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Stops and restarts autoplay. Shown only when the carousel has `autoplay`, and hidden with reduced motion. */
function CarouselPause({ className, onClick, ...props }: ComponentProps<typeof Button>) {
  const { autoplay, paused, togglePaused } = useCarousel();
  if (!autoplay) return null;
  return (
    <Button
      data-slot="carousel-pause"
      variant="ghost"
      size="icon-sm"
      aria-label={paused ? "Play slides" : "Pause slides"}
      onClick={(event) => {
        onClick?.(event);
        togglePaused();
      }}
      className={cn("text-muted-foreground motion-reduce:hidden", className)}
      {...props}
    >
      {paused ? <Play /> : <Pause />}
    </Button>
  );
}

export {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPause,
  CarouselPrevious,
  useCarousel,
};
