// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { Slider } from "./slider";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function render(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(node));
  return host;
}

const inputs = (host: HTMLElement) => [...host.querySelectorAll<HTMLInputElement>("input[type=range]")];

async function press(target: HTMLElement, key: string) {
  await act(async () => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
  });
}

test("arrows, Page Up and End move the thumb", async () => {
  const host = await render(<Slider defaultValue={50} thumbLabels={["Volume"]} />);
  const [thumb] = inputs(host);
  thumb.focus();
  await press(thumb, "ArrowRight");
  expect(thumb.getAttribute("aria-valuenow")).toBe("51");
  await press(thumb, "PageUp");
  expect(thumb.getAttribute("aria-valuenow")).toBe("61");
  await press(thumb, "End");
  expect(thumb.getAttribute("aria-valuenow")).toBe("100");
});

test("range thumbs can't cross", async () => {
  const host = await render(<Slider defaultValue={[25, 50]} thumbLabels={["Minimum", "Maximum"]} />);
  const [low, high] = inputs(host);
  high.focus();
  await press(high, "Home");
  expect(high.getAttribute("aria-valuenow")).toBe("25");
  expect(low.getAttribute("aria-valuenow")).toBe("25");
});
