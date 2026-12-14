// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { Form } from "@base-ui/react/form";
import { afterEach, expect, test } from "vitest";
import { Checkbox, CheckboxGroup } from "./checkbox";
import { Field, FieldError, FieldLabel } from "./field";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function render(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(node));
  return host;
}

const box = (host: HTMLElement, index = 0) => host.querySelectorAll<HTMLElement>("[data-slot=checkbox]")[index];

test("clicking the label text checks it", async () => {
  const host = await render(
    <Field>
      <FieldLabel>
        <Checkbox />
        Accept the terms
      </FieldLabel>
    </Field>,
  );
  expect(box(host).getAttribute("aria-checked")).toBe("false");
  await act(async () => host.querySelector("label")!.click());
  expect(box(host).getAttribute("aria-checked")).toBe("true");
});

test("Space toggles it", async () => {
  const host = await render(<Checkbox aria-label="Accept" />);
  const target = box(host);
  target.focus();
  await act(async () => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    target.dispatchEvent(new KeyboardEvent("keyup", { key: " ", bubbles: true }));
  });
  expect(target.getAttribute("aria-checked")).toBe("true");
});

test("a required checkbox shows its error after submit", async () => {
  const host = await render(
    <Form>
      <Field>
        <FieldLabel>
          <Checkbox required name="terms" />
          Accept the terms
        </FieldLabel>
        <FieldError>Accept the terms to continue.</FieldError>
      </Field>
      <button type="submit">Continue</button>
    </Form>,
  );
  expect(host.textContent).not.toContain("Accept the terms to continue.");
  await act(async () => host.querySelector<HTMLButtonElement>("button[type=submit]")!.click());
  expect(host.textContent).toContain("Accept the terms to continue.");
  expect(box(host).hasAttribute("data-invalid")).toBe(true);
});

test("select-all is mixed with some checked and toggles all", async () => {
  const all = ["email", "sms", "push"];
  const host = await render(
    <CheckboxGroup allValues={all} defaultValue={["email"]} aria-label="Notifications">
      <label>
        <Checkbox parent />
        All
      </label>
      {all.map((value) => (
        <label key={value}>
          <Checkbox value={value} />
          {value}
        </label>
      ))}
    </CheckboxGroup>,
  );
  const parent = box(host, 0);
  expect(parent.getAttribute("aria-checked")).toBe("mixed");
  expect(parent.querySelector(".lucide-minus")).not.toBeNull();
  const row = parent.closest("label")!;
  await act(async () => row.click());
  expect(all.map((_, index) => box(host, index + 1).getAttribute("aria-checked"))).toEqual(["true", "true", "true"]);
  await act(async () => row.click());
  expect(all.map((_, index) => box(host, index + 1).getAttribute("aria-checked"))).toEqual(["false", "false", "false"]);
});
