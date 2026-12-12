// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function mount(multiple: boolean) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () =>
    createRoot(host).render(
      <ToggleGroup multiple={multiple} aria-label="Text style">
        <ToggleGroupItem value="bold" aria-label="Bold" />
        <ToggleGroupItem value="italic" aria-label="Italic" />
        <ToggleGroupItem value="underline" aria-label="Underline" />
      </ToggleGroup>,
    ),
  );
  const buttons = [...host.querySelectorAll("button")];
  const pressed = () => buttons.map((b) => b.getAttribute("aria-pressed") === "true");
  return { buttons, pressed };
}

test("single selection presses one at a time", async () => {
  const { buttons, pressed } = await mount(false);
  await act(async () => buttons[0].click());
  expect(pressed()).toEqual([true, false, false]);
  await act(async () => buttons[2].click());
  expect(pressed()).toEqual([false, false, true]);
});

test("multiple keeps several pressed", async () => {
  const { buttons, pressed } = await mount(true);
  await act(async () => buttons[0].click());
  await act(async () => buttons[2].click());
  expect(pressed()).toEqual([true, false, true]);
});

test("arrow keys move focus", async () => {
  const { buttons } = await mount(false);
  await act(async () => buttons[0].focus());
  await act(async () => {
    buttons[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
  });
  expect(document.activeElement).toBe(buttons[1]);
});
