// @vitest-environment happy-dom
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import InputOTPAlphanumeric from "@/registry/perception/examples/input-otp-alphanumeric";
import InputOTPDemo from "@/registry/perception/examples/input-otp-demo";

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
  return [...host.querySelectorAll<HTMLInputElement>("[data-slot=input-otp-slot]")];
}

async function typeInto(slot: HTMLInputElement, text: string) {
  await act(async () => {
    slot.focus();
    slot.dispatchEvent(new KeyboardEvent("keydown", { key: text, bubbles: true, cancelable: true }));
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    setter.call(slot, text);
    slot.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: text }));
  });
  await wait(30);
}

const values = (slots: HTMLInputElement[]) => slots.map((slot) => slot.value).join("");

test("typing a digit moves to the next slot", async () => {
  const slots = await mount(<InputOTPDemo />);
  await typeInto(slots[0], "4");
  expect(slots[0].value).toBe("4");
  expect(document.activeElement).toBe(slots[1]);
});

test("pasting a full code fills every slot", async () => {
  const slots = await mount(<InputOTPDemo />);
  await act(async () => {
    slots[0].focus();
    const data = new DataTransfer();
    data.setData("text/plain", "482913");
    slots[0].dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
  });
  await wait(30);
  expect(values(slots)).toBe("482913");
});

test("Backspace in an empty slot goes back and clears it", async () => {
  const slots = await mount(<InputOTPDemo />);
  await typeInto(slots[0], "4");
  await typeInto(slots[1], "8");
  expect(document.activeElement).toBe(slots[2]);
  await act(async () => {
    slots[2].dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", bubbles: true, cancelable: true }));
  });
  await wait(30);
  expect(document.activeElement).toBe(slots[1]);
  expect(values(slots)).toBe("4");
});

test("the first slot autofills one-time codes and numeric codes bring up the number keyboard", async () => {
  const slots = await mount(<InputOTPDemo />);
  expect(slots[0].getAttribute("autocomplete")).toBe("one-time-code");
  expect(slots[0].getAttribute("inputmode")).toBe("numeric");
  expect(slots[1].getAttribute("aria-label")).toBe("Character 2 of 6");
});

test("a numeric code refuses letters", async () => {
  const slots = await mount(<InputOTPDemo />);
  await typeInto(slots[0], "a");
  expect(values(slots)).toBe("");
});

test("the alphanumeric example accepts letters", async () => {
  const slots = await mount(<InputOTPAlphanumeric />);
  await typeInto(slots[0], "K");
  expect(slots[0].value).toBe("K");
});
