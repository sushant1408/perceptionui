// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// happy-dom has no layout, so Embla can't measure slides. A stand-in API with five snaps.
const embla = vi.hoisted(() => {
  type Listener = (api: unknown, event: string) => void;
  const state = { selected: 0, loop: false, listeners: new Map<string, Set<Listener>>() };
  // Embla calls each listener with its API and the event's name.
  const emit = (event: string) => state.listeners.get(event)?.forEach((listener) => listener(api, event));
  const count = 5;
  const api = {
    selectedScrollSnap: () => state.selected,
    scrollSnapList: () => Array.from({ length: count }, (_, index) => index / count),
    canScrollPrev: () => state.loop || state.selected > 0,
    canScrollNext: () => state.loop || state.selected < count - 1,
    scrollNext: vi.fn(() => {
      state.selected = (state.selected + 1) % count;
      emit("select");
    }),
    scrollPrev: vi.fn(() => {
      state.selected = (state.selected - 1 + count) % count;
      emit("select");
    }),
    scrollTo: vi.fn((index: number) => {
      state.selected = index;
      emit("select");
    }),
    slideNodes: () => [...document.querySelectorAll<HTMLElement>("[data-slot=carousel-item]")],
    on(event: string, listener: Listener) {
      if (!state.listeners.has(event)) state.listeners.set(event, new Set());
      state.listeners.get(event)!.add(listener);
      return api;
    },
    off(event: string, listener: Listener) {
      state.listeners.get(event)?.delete(listener);
      return api;
    },
  };
  return { state, api };
});
const emblaCalls = vi.hoisted(() => [] as { name: string }[][]);
vi.mock("embla-carousel-react", () => ({
  default: (_options: unknown, plugins: { name: string }[] = []) => {
    emblaCalls.push(plugins);
    return [() => {}, embla.api];
  },
}));

import { Carousel, CarouselContent, CarouselDots, CarouselItem, CarouselNext, CarouselPause, CarouselPrevious } from "./carousel";

let reduced = false;
const roots: Root[] = [];
beforeEach(() => {
  embla.state.selected = 0;
  embla.state.listeners.clear();
  vi.clearAllMocks();
  reduced = false;
  window.matchMedia = ((query: string) => ({
    matches: reduced && query.includes("reduce"),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance", "setTimeout", "clearTimeout"] });
});
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
  vi.useRealTimers();
});

async function mount(autoplay?: number, wheel?: boolean) {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  roots.push(root);
  await act(async () =>
    root.render(
      <Carousel aria-label="Featured work" autoplay={autoplay} wheel={wheel}>
        <CarouselContent>
          {[1, 2, 3, 4, 5].map((n) => (
            <CarouselItem key={n}>Slide {n}</CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
        <CarouselDots />
        <CarouselPause />
      </Carousel>,
    ),
  );
  return host;
}

const wait = (ms: number) => act(async () => void vi.advanceTimersByTime(ms));
const box = (host: HTMLElement) => host.querySelector<HTMLElement>("[data-slot=carousel]")!;
const progress = (host: HTMLElement) => Number(box(host).style.getPropertyValue("--carousel-progress") || 0);

test("slides are labelled by their place once it mounts", async () => {
  const host = await mount();
  const items = host.querySelectorAll("[data-slot=carousel-item]");
  expect(items[2].getAttribute("aria-label")).toBe("3 of 5");
});

test("autoplay advances after 5s and the fill follows the time", async () => {
  const host = await mount(5000);
  await wait(2500);
  expect(progress(host)).toBeGreaterThan(0.45);
  expect(progress(host)).toBeLessThan(0.55);
  expect(embla.api.scrollNext).not.toHaveBeenCalled();
  await wait(2600);
  expect(embla.api.scrollNext).toHaveBeenCalledTimes(1);
  expect(progress(host)).toBeLessThan(0.1);
});

test("hover, focus and the pause button hold the fill; leaving continues from it", async () => {
  const host = await mount(5000);
  await wait(2000);
  await act(async () => void box(host).dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" })));
  const held = progress(host);
  await wait(4000);
  expect(progress(host)).toBeCloseTo(held, 2);
  expect(embla.api.scrollNext).not.toHaveBeenCalled();
  await act(async () => void box(host).dispatchEvent(new PointerEvent("pointerleave", { pointerType: "mouse" })));
  await wait(3100);
  expect(embla.api.scrollNext).toHaveBeenCalledTimes(1);

  const next = host.querySelector<HTMLElement>("[data-slot=carousel-next]")!;
  vi.spyOn(next, "matches").mockImplementation((selector) => selector === ":focus-visible");
  await act(async () => void next.dispatchEvent(new FocusEvent("focusin", { bubbles: true })));
  await wait(6000);
  expect(embla.api.scrollNext).toHaveBeenCalledTimes(1);
  await act(async () => void next.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: document.body })));

  const pause = host.querySelector<HTMLButtonElement>("[data-slot=carousel-pause]")!;
  expect(pause.getAttribute("aria-label")).toBe("Pause slides");
  await act(async () => pause.click());
  await wait(6000);
  expect(embla.api.scrollNext).toHaveBeenCalledTimes(1);
  expect(pause.getAttribute("aria-label")).toBe("Play slides");
});

// Most browsers focus a button when it's clicked; only keyboard focus should hold autoplay.
test("focus from a mouse click on a control doesn't hold autoplay", async () => {
  const host = await mount(5000);
  const next = host.querySelector<HTMLElement>("[data-slot=carousel-next]")!;
  vi.spyOn(next, "matches").mockImplementation((selector) => selector !== ":focus-visible");
  await act(async () => void next.dispatchEvent(new FocusEvent("focusin", { bubbles: true })));
  await wait(5100);
  expect(embla.api.scrollNext).toHaveBeenCalledTimes(1);
});

test("pressing Play resumes, even while keyboard focus stays on the button", async () => {
  const host = await mount(5000);
  const pause = host.querySelector<HTMLButtonElement>("[data-slot=carousel-pause]")!;
  vi.spyOn(pause, "matches").mockImplementation((selector) => selector === ":focus-visible");
  await act(async () => void pause.dispatchEvent(new FocusEvent("focusin", { bubbles: true })));
  await act(async () => pause.click());
  await act(async () => pause.click());
  expect(pause.getAttribute("aria-label")).toBe("Pause slides");
  await wait(5100);
  expect(embla.api.scrollNext).toHaveBeenCalledTimes(1);
});

// A hidden tab stops animation frames, so the first frame back would count the whole time away.
test("coming back to a hidden tab doesn't skip a slide", async () => {
  const host = await mount(5000);
  await wait(1000);
  const now = performance.now.bind(performance);
  vi.spyOn(performance, "now").mockImplementation(() => now() + 60000);
  await wait(50);
  expect(embla.api.scrollNext).not.toHaveBeenCalled();
  expect(progress(host)).toBeLessThan(0.5);
});

test("with reduced motion autoplay never advances", async () => {
  reduced = true;
  await mount(5000);
  await wait(12000);
  expect(embla.api.scrollNext).not.toHaveBeenCalled();
});

test("arrow keys move when focus is inside", async () => {
  const host = await mount();
  const next = host.querySelector<HTMLElement>("[data-slot=carousel-next]")!;
  await act(async () => void next.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })));
  expect(embla.api.scrollNext).toHaveBeenCalledTimes(1);
  await act(async () => void next.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true })));
  expect(embla.api.scrollPrev).toHaveBeenCalledTimes(1);
});

test("a dot jumps to its slide and restarts the wait", async () => {
  const host = await mount(5000);
  await wait(3000);
  const dots = host.querySelectorAll<HTMLButtonElement>("[data-slot=carousel-dot]");
  expect(dots).toHaveLength(5);
  expect(dots[2].getAttribute("aria-label")).toBe("Go to slide 3 of 5");
  await act(async () => dots[2].click());
  expect(embla.api.scrollTo).toHaveBeenCalledWith(2, false);
  expect(progress(host)).toBe(0);
  expect(host.querySelectorAll("[data-slot=carousel-dot]")[2].getAttribute("aria-current")).toBe("true");
});

test("the current autoplay dot is a 24px pill that fills, and dots reach 44px on touch", async () => {
  const host = await mount(5000);
  const [current] = host.querySelectorAll("[data-slot=carousel-dot]");
  expect(current.className).toContain("pointer-coarse:h-11");
  // 19px each side of a 6px dot makes a 44px-wide target on touch.
  expect(current.className).toContain("pointer-coarse:px-[19px]");
  const visual = current.querySelector("[data-slot=carousel-dot-indicator]")!;
  expect(visual.className.split(" ")).toContain("w-6");
  expect(current.querySelector("[data-slot=carousel-dot-fill]")!.className).toContain("scale-x-[var(--carousel-progress,0)]");
});

// The old dot's fill fades out full as its pill shrinks, rather than dropping to empty with the restarted timer.
test("every autoplay dot keeps its fill; a dot that isn't current holds it full and fades it out", async () => {
  const host = await mount(5000);
  const fills = host.querySelectorAll("[data-slot=carousel-dot-fill]");
  expect(fills).toHaveLength(5);
  expect(fills[0].className).toContain("opacity-100");
  expect(fills[1].className.split(" ")).toEqual(expect.arrayContaining(["scale-x-100", "opacity-0"]));
  expect(fills[1].className).toContain("transition-opacity");
});

test("previous is disabled on the first slide without loop", async () => {
  const host = await mount();
  expect(host.querySelector<HTMLButtonElement>("[data-slot=carousel-previous]")!.disabled).toBe(true);
  expect(host.querySelector<HTMLButtonElement>("[data-slot=carousel-next]")!.disabled).toBe(false);
});

// Off by default: scrolling the page over a carousel should scroll the page.
test("wheel adds Embla's wheel gestures plugin; without it there's none", async () => {
  emblaCalls.length = 0;
  await mount();
  expect(emblaCalls.at(-1)!.map((plugin) => plugin.name)).not.toContain("wheelGestures");
  emblaCalls.length = 0;
  await mount(undefined, true);
  expect(emblaCalls.at(-1)!.map((plugin) => plugin.name)).toContain("wheelGestures");
});
