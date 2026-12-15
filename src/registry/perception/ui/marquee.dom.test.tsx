// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Marquee, MarqueeContent, MarqueeFade, MarqueeItem, type MarqueeOwnProps } from "./marquee";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// happy-dom runs no CSS animations and has no layout. Each copy gets one fake animation whose
// playbackRate the Marquee steers; a copy is 400px long and the box 600px.
const animations = new WeakMap<Element, { playbackRate: number; currentTime: number | null }[]>();
Element.prototype.getAnimations = function (this: Element) {
  if (this.getAttribute("data-slot") !== "marquee-copy") return [];
  if (!animations.has(this)) animations.set(this, [{ playbackRate: 1, currentTime: 0 }]);
  return animations.get(this) as unknown as Animation[];
};
HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
  const slot = this.getAttribute("data-slot");
  const width = slot === "marquee-copy" ? 400 : slot === "marquee-content" ? 600 : 0;
  return { x: 0, y: 0, top: 0, left: 0, right: width, bottom: 40, width, height: 40, toJSON() {} } as DOMRect;
};

const roots: Root[] = [];
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance", "setTimeout", "clearTimeout"] });
});
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
  vi.useRealTimers();
});

async function mount(props: MarqueeOwnProps = {}, fade?: number) {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  roots.push(root);
  await act(async () =>
    root.render(
      <Marquee aria-label="Customer logos" {...props}>
        {fade !== undefined && <MarqueeFade size={fade} />}
        <MarqueeContent>
          <MarqueeItem>
            <a href="#northwind">Northwind</a>
          </MarqueeItem>
          <MarqueeItem>Lumen</MarqueeItem>
        </MarqueeContent>
      </Marquee>,
    ),
  );
  return host;
}

const rates = (host: HTMLElement) =>
  [...host.querySelectorAll("[data-slot=marquee-copy]")].map((copy) => copy.getAnimations()[0].playbackRate);
const wait = (ms: number) => act(async () => void vi.advanceTimersByTime(ms));
const root = (host: HTMLElement) => host.querySelector<HTMLElement>("[data-slot=marquee]")!;

test("hover eases every copy to a stop in 600ms and back", async () => {
  const host = await mount();
  await act(async () => void root(host).dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" })));
  await wait(100);
  for (const rate of rates(host)) {
    expect(rate).toBeLessThan(1);
    expect(rate).toBeGreaterThan(0);
  }
  await wait(520);
  expect(new Set(rates(host))).toEqual(new Set([0]));
  await act(async () => void root(host).dispatchEvent(new PointerEvent("pointerleave", { pointerType: "mouse" })));
  await wait(620);
  expect(new Set(rates(host))).toEqual(new Set([1]));
});

// A mouse click focuses what it clicks in most browsers; only keyboard focus should hold it.
test("keyboard focus inside stops it; focus from a mouse click doesn't", async () => {
  const host = await mount({ pauseOnHover: false });
  const link = host.querySelector("a")!;
  const visible = vi.spyOn(link, "matches").mockImplementation((selector) => selector !== ":focus-visible");
  await act(async () => void link.dispatchEvent(new FocusEvent("focusin", { bubbles: true })));
  await wait(620);
  expect(new Set(rates(host))).toEqual(new Set([1]));

  visible.mockImplementation((selector) => selector === ":focus-visible");
  await act(async () => void link.dispatchEvent(new FocusEvent("focusin", { bubbles: true })));
  await wait(620);
  expect(new Set(rates(host))).toEqual(new Set([0]));
  await act(async () => void link.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: document.body })));
  await wait(620);
  expect(new Set(rates(host))).toEqual(new Set([1]));
});

// Without a fixed size, more copies make the box longer, which asks for more copies.
test("a box that grows with its content stops at 20 copies and warns", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const rect = HTMLElement.prototype.getBoundingClientRect;
  HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
    const slot = this.getAttribute("data-slot");
    const height = slot === "marquee-copy" ? 40 : slot === "marquee-content" ? 100000 : 0;
    return { x: 0, y: 0, top: 0, left: 0, right: 0, bottom: height, width: 0, height, toJSON() {} } as DOMRect;
  };
  try {
    const host = await mount({ direction: "up" });
    expect(host.querySelectorAll("[data-slot=marquee-copy]")).toHaveLength(20);
    expect(warn.mock.calls.flat().join(" ")).toContain("height");
  } finally {
    HTMLElement.prototype.getBoundingClientRect = rect;
    warn.mockRestore();
  }
});


test("pauseOnHover={false} keeps it running under the pointer", async () => {
  const host = await mount({ pauseOnHover: false });
  await act(async () => void root(host).dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" })));
  await wait(620);
  expect(new Set(rates(host))).toEqual(new Set([1]));
});

test("speed sets the duration from the measured copy", async () => {
  const host = await mount({ speed: 40, gap: 32 });
  // (400px copy + 32px gap) / 40px per second
  expect(host.querySelector<HTMLElement>("[data-slot=marquee-content]")!.style.getPropertyValue("--marquee-duration")).toBe("10.8s");
});

test("enough copies fill the box with one to spare", async () => {
  const host = await mount({ gap: 32 });
  // A 600px box holds two 432px slots; a third keeps the loop from showing a gap.
  expect(host.querySelectorAll("[data-slot=marquee-copy]")).toHaveLength(3);
});

test("a fade's own size reaches the root", async () => {
  const host = await mount({}, 24);
  expect(root(host).style.getPropertyValue("--marquee-fade")).toBe("24px");
});
