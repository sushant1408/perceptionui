// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { ScrollArea } from "./scroll-area";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const sizes = ["scrollHeight", "clientHeight", "scrollWidth", "clientWidth", "offsetHeight", "offsetWidth"] as const;
const saved = new Map(sizes.map((s) => [s, Object.getOwnPropertyDescriptor(HTMLElement.prototype, s)]));

afterEach(() => {
  document.body.innerHTML = "";
  for (const [s, d] of saved) if (d) Object.defineProperty(HTMLElement.prototype, s, d);
});

/** Every element reports `content` px of content in a 100 px box. */
function stubSizes(content: number) {
  for (const s of sizes) {
    const value = s.startsWith("scroll") ? content : 100;
    Object.defineProperty(HTMLElement.prototype, s, { configurable: true, get: () => value });
  }
}

async function mount() {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(<ScrollArea aria-label="Tags">Tags</ScrollArea>));
  await act(async () => new Promise((r) => setTimeout(r, 50)));
  return host.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]')!;
}

test("the viewport takes keyboard focus only when it overflows", async () => {
  stubSizes(500);
  expect((await mount()).tabIndex).toBe(0);
  document.body.innerHTML = "";
  stubSizes(100);
  expect((await mount()).tabIndex).toBe(-1);
});
