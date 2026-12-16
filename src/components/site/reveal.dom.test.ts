// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from "vitest";
import { revealChange } from "@/components/site/reveal";

type Doc = { startViewTransition?: unknown };

function motion(reduce: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: reduce && query.includes("reduce"), addEventListener() {}, removeEventListener() {} }));
}

function transitions() {
  const animate = vi.fn();
  document.documentElement.animate = animate as unknown as Element["animate"];
  const start = vi.fn((update: () => void) => {
    update();
    return { ready: Promise.resolve(), finished: Promise.resolve(), updateCallbackDone: Promise.resolve() };
  });
  (document as unknown as Doc).startViewTransition = start;
  return { start, animate };
}

afterEach(() => {
  delete (document as unknown as Doc).startViewTransition;
  document.documentElement.removeAttribute("data-reveal");
  vi.unstubAllGlobals();
});

const button = () => {
  const el = document.createElement("button");
  el.getBoundingClientRect = () => ({ left: 100, top: 200, width: 40, height: 20 }) as DOMRect;
  return el;
};

test("without view transitions the change applies at once", () => {
  motion(false);
  const apply = vi.fn();
  revealChange(button(), null, apply);
  expect(apply).toHaveBeenCalledOnce();
});

test("with reduced motion the change applies at once, with no transition", () => {
  motion(true);
  const { start } = transitions();
  const apply = vi.fn();
  revealChange(button(), null, apply);
  expect(apply).toHaveBeenCalledOnce();
  expect(start).not.toHaveBeenCalled();
});

test("a click grows the new look as a circle from the pointer over 800ms", async () => {
  motion(false);
  const { start, animate } = transitions();
  const apply = vi.fn();
  revealChange(button(), { clientX: 30, clientY: 40, detail: 1 }, apply);
  expect(start).toHaveBeenCalledOnce();
  expect(apply).toHaveBeenCalledOnce();
  expect(document.documentElement.hasAttribute("data-reveal")).toBe(true);
  await Promise.resolve();
  await Promise.resolve();
  const [frames, options] = animate.mock.calls[0];
  expect(frames.clipPath[0]).toBe("circle(0px at 30px 40px)");
  expect(options).toMatchObject({ duration: 800, easing: "cubic-bezier(0.32, 0.72, 0, 1)", pseudoElement: "::view-transition-new(root)" });
});

test("from the keyboard the circle starts at the control's center", async () => {
  motion(false);
  const { animate } = transitions();
  revealChange(button(), { clientX: 0, clientY: 0, detail: 0 }, () => {});
  await Promise.resolve();
  await Promise.resolve();
  expect(animate.mock.calls[0][0].clipPath[0]).toBe("circle(0px at 120px 210px)");
});
