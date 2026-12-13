// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import PopoverForm from "@/registry/perception/examples/popover-form";
import { expectPopupLook } from "../../popup-look";
import { Button } from "./button";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "./popover";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];

// Unmount, not just clear the page: an open popover's portal belongs to its root.
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
});

const wait = (ms: number) => act(async () => new Promise((resolve) => setTimeout(resolve, ms)));
const content = () => document.querySelector<HTMLElement>("[data-slot=popover-content]");

async function mount(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  roots.push(root);
  await act(async () => root.render(node));
  return host;
}

async function renderBasic() {
  const host = await mount(
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>Open</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Dimensions</PopoverTitle>
          <PopoverDescription>Set the layer size.</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>,
  );
  return host.querySelector<HTMLButtonElement>("[data-slot=popover-trigger]")!;
}

test("the trigger opens it and Escape closes it, returning focus", async () => {
  const trigger = await renderBasic();
  expect(content()).toBeNull();
  await act(async () => {
    trigger.focus();
    trigger.click();
  });
  await wait(50);
  expect(content()).not.toBeNull();
  expectPopupLook(content()!, { padding: "p-4" });
  await act(async () => {
    document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });
  await wait(300);
  expect(content()).toBeNull();
  expect(document.activeElement).toBe(trigger);
});

test("title and description name and describe the popup", async () => {
  const trigger = await renderBasic();
  await act(async () => trigger.click());
  await wait(50);
  const popup = content()!;
  const title = document.getElementById(popup.getAttribute("aria-labelledby") ?? "");
  const description = document.getElementById(popup.getAttribute("aria-describedby") ?? "");
  expect(title?.textContent).toBe("Dimensions");
  expect(description?.textContent).toBe("Set the layer size.");
});

test("submitting the form example closes it", async () => {
  const host = await mount(<PopoverForm />);
  const trigger = host.querySelector<HTMLButtonElement>("[data-slot=popover-trigger]")!;
  await act(async () => trigger.click());
  await wait(50);
  const form = content()!.querySelector("form")!;
  const textarea = form.querySelector("textarea")!;
  await act(async () => {
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!;
    setter.call(textarea, "The docs search is great.");
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await act(async () => form.requestSubmit());
  await wait(300);
  expect(content()).toBeNull();
});
