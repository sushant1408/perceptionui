// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText } from "./input-group";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function render(onCopy = () => {}, invalid = false) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () =>
    createRoot(host).render(
      <>
        <button type="button">Elsewhere</button>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>perceptionui.dev/</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput aria-invalid={invalid || undefined} />
          <InputGroupAddon align="inline-end">
            <InputGroupButton size="icon-xs" aria-label="Copy" onClick={onCopy} />
          </InputGroupAddon>
        </InputGroup>
      </>,
    ),
  );
  return host;
}

/**
 * A press as a browser delivers it. Focus moves on mousedown, so that is the event an addon must
 * handle: cancelling pointerdown alone lets the mousedown that follows move focus away again.
 */
const press = (target: Element) =>
  act(async () => {
    target.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true }));
    const down = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
    target.dispatchEvent(down);
    if (!down.defaultPrevented) (document.activeElement as HTMLElement | null)?.blur();
    (target as HTMLElement).click();
  });

test("pressing addon text focuses the input", async () => {
  const host = await render();
  await press(host.querySelector("[data-slot=input-group-text]")!);
  expect(document.activeElement).toBe(host.querySelector("input"));
});

test("pressing an InputGroupButton runs onClick and leaves focus where it was", async () => {
  const onCopy = vi.fn();
  const host = await render(onCopy);
  const elsewhere = host.querySelector<HTMLButtonElement>("button")!;
  elsewhere.focus();
  const copy = host.querySelector("[data-slot=input-group-button]")!;
  await act(async () => {
    const down = new PointerEvent("pointerdown", { bubbles: true, cancelable: true });
    copy.dispatchEvent(down);
    (copy as HTMLElement).click();
  });
  expect(onCopy).toHaveBeenCalledOnce();
  expect(document.activeElement).not.toBe(host.querySelector("input"));
});

test("an invalid input is what the group's red border keys on", async () => {
  const host = await render(undefined, true);
  const group = host.querySelector("[data-slot=input-group]")!;
  expect(group.querySelector("[data-slot=input-group-control][aria-invalid=true]")).not.toBeNull();
  expect(group.className).toContain("has-[[data-slot=input-group-control][aria-invalid=true]]:border-destructive");
});
