// @vitest-environment happy-dom
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import NumberFieldCurrency from "@/registry/perception/examples/number-field-currency";
import NumberFieldDemo from "@/registry/perception/examples/number-field-demo";
import NumberFieldMinMax from "@/registry/perception/examples/number-field-min-max";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
});

const wait = (ms: number) => act(async () => new Promise((resolve) => setTimeout(resolve, ms)));

async function mount(node: ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  roots.push(root);
  await act(async () => root.render(node));
  return {
    input: host.querySelector<HTMLInputElement>("[data-slot=number-field-input]")!,
    decrement: host.querySelector<HTMLButtonElement>("[data-slot=number-field-decrement]")!,
    increment: host.querySelector<HTMLButtonElement>("[data-slot=number-field-increment]")!,
  };
}

async function key(target: Element, name: string) {
  await act(async () => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));
  });
  await wait(30);
}

test("Arrow Up and Down step the value", async () => {
  const { input } = await mount(<NumberFieldDemo />);
  expect(input.value).toBe("1");
  await act(async () => input.focus());
  await key(input, "ArrowUp");
  await key(input, "ArrowUp");
  expect(input.value).toBe("3");
  await key(input, "ArrowDown");
  expect(input.value).toBe("2");
});

test("the increment button adds a step", async () => {
  const { input, increment } = await mount(<NumberFieldDemo />);
  await act(async () => {
    increment.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerType: "mouse" }));
    increment.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, button: 0, pointerType: "mouse" }));
    increment.click();
  });
  await wait(30);
  expect(Number(input.value)).toBeGreaterThan(1);
});

test("at the minimum the decrement button is disabled", async () => {
  const { decrement, increment } = await mount(<NumberFieldMinMax />);
  expect(decrement.hasAttribute("data-disabled") || decrement.disabled).toBe(true);
  expect(increment.hasAttribute("data-disabled") || increment.disabled).toBe(false);
});

test("the currency example shows $12.50 in the browser", async () => {
  const { input } = await mount(<NumberFieldCurrency />);
  expect(input.value).toBe("$12.50");
});
