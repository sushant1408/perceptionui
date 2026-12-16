// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { ShowcaseTile } from "@/components/home/showcase";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function mount() {
  const host = document.createElement("div");
  document.body.append(host);
  await act(async () =>
    createRoot(host).render(
      <ShowcaseTile name="Marquee" href="/docs/components/marquee" caption="Loops." ambient>
        <span>moving</span>
      </ShowcaseTile>,
    ),
  );
  const tile = host.querySelector<HTMLElement>("[data-slot=showcase-tile]")!;
  const toggle = host.querySelector<HTMLButtonElement>("button[aria-pressed]")!;
  return { tile, toggle };
}

function point(tile: HTMLElement, type: "pointerenter" | "pointerleave", pointerType: string) {
  const event = new Event(type);
  Object.defineProperty(event, "pointerType", { value: pointerType });
  act(() => {
    tile.dispatchEvent(event);
  });
}

test("an ambient tile holds still until a mouse points at it", async () => {
  const { tile } = await mount();
  expect(tile.hasAttribute("data-paused")).toBe(true);
  point(tile, "pointerenter", "mouse");
  expect(tile.hasAttribute("data-paused")).toBe(false);
  point(tile, "pointerleave", "mouse");
  expect(tile.hasAttribute("data-paused")).toBe(true);
});

test("a touch doesn't play it; the Play toggle does, and keeps it playing", async () => {
  const { tile, toggle } = await mount();
  point(tile, "pointerenter", "touch");
  expect(tile.hasAttribute("data-paused")).toBe(true);
  expect(toggle.getAttribute("aria-label")).toBe("Play Marquee");
  act(() => toggle.click());
  expect(toggle.getAttribute("aria-pressed")).toBe("true");
  expect(tile.hasAttribute("data-paused")).toBe(false);
  point(tile, "pointerleave", "mouse");
  expect(tile.hasAttribute("data-paused")).toBe(false);
  act(() => toggle.click());
  expect(tile.hasAttribute("data-paused")).toBe(true);
});
