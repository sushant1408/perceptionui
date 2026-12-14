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

test("Page Up moves ten steps, whatever the step", async () => {
  const host = await render(
    <>
      <Slider defaultValue={200} max={1000} step={10} thumbLabels={["Price"]} />
      <Slider defaultValue={0.3} min={0} max={10} step={0.1} thumbLabels={["Temperature"]} />
    </>,
  );
  const [price, temperature] = inputs(host);
  price.focus();
  await press(price, "PageUp");
  expect(price.getAttribute("aria-valuenow")).toBe("300");
  temperature.focus();
  await press(temperature, "PageUp");
  expect(Number(temperature.getAttribute("aria-valuenow"))).toBeCloseTo(1.3);
});

test("an explicit largeStep still wins", async () => {
  const host = await render(<Slider defaultValue={50} largeStep={5} thumbLabels={["Volume"]} />);
  const [thumb] = inputs(host);
  thumb.focus();
  await press(thumb, "PageUp");
  expect(thumb.getAttribute("aria-valuenow")).toBe("55");
});
