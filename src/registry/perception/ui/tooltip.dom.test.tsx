// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { Button } from "./button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function render(arrow?: boolean) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () =>
    createRoot(host).render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger render={<Button variant="outline" size="icon" aria-label="Save" />}>S</TooltipTrigger>
          <TooltipContent arrow={arrow}>Save the draft</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    ),
  );
  return host.querySelector<HTMLButtonElement>("[data-slot=tooltip-trigger]")!;
}

const content = () => document.querySelector("[data-slot=tooltip-content]");

test("keyboard focus opens it and Escape closes it", async () => {
  const trigger = await render();
  expect(content()).toBeNull();
  await act(async () => {
    trigger.focus();
    trigger.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
  });
  await act(async () => new Promise((resolve) => setTimeout(resolve, 50)));
  expect(content()?.textContent).toBe("Save the draft");
  await act(async () => {
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });
  await act(async () => new Promise((resolve) => setTimeout(resolve, 300)));
  expect(content()).toBeNull();
});

test("the trigger keeps its own label: the tooltip is a hint, not the name", async () => {
  const trigger = await render();
  expect(trigger.getAttribute("aria-label")).toBe("Save");
  expect(trigger.tagName).toBe("BUTTON");
});

async function open(arrow?: boolean) {
  const trigger = await render(arrow);
  await act(async () => {
    trigger.focus();
    trigger.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
  });
  await act(async () => new Promise((resolve) => setTimeout(resolve, 50)));
}

test("no arrow unless you ask for one", async () => {
  await open();
  expect(content()).not.toBeNull();
  expect(content()?.querySelector("[data-slot=tooltip-arrow]")).toBeNull();
});

test("the arrow sits behind the label's content, so it never paints over a Kbd", async () => {
  await open(true);
  const arrow = content()?.querySelector("[data-slot=tooltip-arrow]");
  // The label is its own stacking context and the arrow sits below its content, over its background.
  expect(content()?.getAttribute("class")?.split(" ")).toContain("isolate");
  expect(arrow?.getAttribute("class")?.split(" ")).toContain("-z-10");
});

test("an arrow points at the trigger, from whichever side the tooltip opens on", async () => {
  const trigger = await render(true);
  await act(async () => {
    trigger.focus();
    trigger.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
  });
  await act(async () => new Promise((resolve) => setTimeout(resolve, 50)));
  const arrow = content()?.querySelector("[data-slot=tooltip-arrow]");
  expect(arrow).not.toBeNull();
  expect(arrow?.getAttribute("data-side")).toBe("top");
  expect(arrow?.getAttribute("aria-hidden")).toBe("true");
  // It adds nothing to what the tooltip says.
  expect(content()?.textContent).toBe("Save the draft");
});
