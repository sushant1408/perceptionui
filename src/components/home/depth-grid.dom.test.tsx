// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { DepthGrid } from "@/components/home/depth-grid";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const context = new Proxy({} as Record<string, unknown>, {
  get: (target, key) => (key in target ? target[key as string] : () => {}),
  set: (target, key, value) => ((target[key as string] = value), true),
});

let reduced = false;
const frames = vi.fn();

beforeEach(() => {
  reduced = false;
  frames.mockReset();
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduce") ? reduced : false,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    frames(callback);
    return 1;
  });
  HTMLCanvasElement.prototype.getContext = (() => context) as never;
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

async function mount() {
  const host = document.createElement("div");
  document.body.append(host);
  await act(async () => createRoot(host).render(<DepthGrid />));
  return host;
}

function move(target: Element, pointerType: string) {
  const event = new Event("pointermove");
  Object.assign(event, { pointerType, clientX: 40, clientY: 40 });
  target.dispatchEvent(event);
}

test("the grid is decoration: hidden from assistive tech and never in the way of a click", async () => {
  const host = await mount();
  const canvas = host.querySelector("canvas")!;
  expect(canvas.getAttribute("aria-hidden")).toBe("true");
  expect(canvas.closest("[data-slot=depth-grid]")!.className).toContain("pointer-events-none");
});

test("a mouse moving over the hero starts the tiles lifting", async () => {
  const host = await mount();
  frames.mockReset();
  move(host, "mouse");
  expect(frames).toHaveBeenCalled();
});

test("touch and reduced motion get the still grid", async () => {
  const host = await mount();
  frames.mockReset();
  move(host, "touch");
  expect(frames).not.toHaveBeenCalled();

  document.body.innerHTML = "";
  reduced = true;
  const still = await mount();
  frames.mockReset();
  move(still, "mouse");
  expect(frames).not.toHaveBeenCalled();
});
