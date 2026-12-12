// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { Field, FieldItem, FieldLabel } from "./field";
import { Switch } from "./switch";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function render(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(node));
  return host;
}

test("clicking the label toggles it", async () => {
  const host = await render(
    <Field>
      <FieldItem>
        <FieldLabel>
          Airplane mode
          <Switch />
        </FieldLabel>
      </FieldItem>
    </Field>,
  );
  const toggle = host.querySelector("[data-slot=switch]")!;
  expect(toggle.getAttribute("aria-checked")).toBe("false");
  await act(async () => host.querySelector("label")!.click());
  expect(toggle.getAttribute("aria-checked")).toBe("true");
});

test("Space toggles it", async () => {
  const host = await render(<Switch aria-label="Airplane mode" />);
  const toggle = host.querySelector<HTMLElement>("[data-slot=switch]")!;
  toggle.focus();
  await act(async () => {
    toggle.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    toggle.dispatchEvent(new KeyboardEvent("keyup", { key: " ", bubbles: true }));
  });
  expect(toggle.getAttribute("aria-checked")).toBe("true");
});
