// @vitest-environment happy-dom
import { Form } from "@base-ui/react/form";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";
import { Input } from "./input";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function render(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(node));
  return host;
}

async function workspaceForm({ disabled = false } = {}) {
  const host = await render(
    <Form>
      <Field name="name" disabled={disabled}>
        <FieldLabel>Workspace name</FieldLabel>
        <Input required />
        <FieldDescription>Shown to everyone you invite.</FieldDescription>
        <FieldError match="valueMissing">Give the workspace a name.</FieldError>
      </Field>
      <button type="submit">Create workspace</button>
    </Form>,
  );
  return {
    host,
    input: host.querySelector("input")!,
    label: host.querySelector("label")!,
    submit: () => act(async () => host.querySelector<HTMLButtonElement>("button[type=submit]")!.click()),
  };
}

const describedBy = (input: HTMLInputElement) => (input.getAttribute("aria-describedby") ?? "").split(" ");

// happy-dom doesn't move focus on a label click; the association is what browsers act on, and the
// browser pass checks the click itself.
test("the label is associated with the input", async () => {
  const { input, label } = await workspaceForm();
  expect(input.id).not.toBe("");
  expect(label.htmlFor).toBe(input.id);
});

test("the description is in aria-describedby", async () => {
  const { host, input } = await workspaceForm();
  const description = [...host.querySelectorAll("p")].find((p) => p.textContent?.includes("everyone"))!;
  expect(describedBy(input)).toContain(description.id);
});

test("no error before submit; after an empty submit it shows, marks the input and describes it", async () => {
  const { host, input, submit } = await workspaceForm();
  expect(host.textContent).not.toContain("Give the workspace a name.");
  await submit();
  expect(host.textContent).toContain("Give the workspace a name.");
  expect(input.getAttribute("aria-invalid")).toBe("true");
  const error = [...host.querySelectorAll("[data-slot=field-error]")][0] as HTMLElement;
  expect(describedBy(input)).toContain(error.id);
});

test("typing a valid value clears the error", async () => {
  const { host, input, submit } = await workspaceForm();
  await submit();
  await act(async () => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    set.call(input, "Perception Labs");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  expect(host.textContent).not.toContain("Give the workspace a name.");
  expect(input.hasAttribute("aria-invalid")).toBe(false);
});

test("a disabled Field disables its control and mutes its label", async () => {
  const { input, label } = await workspaceForm({ disabled: true });
  expect(input.disabled).toBe(true);
  expect(label.hasAttribute("data-disabled")).toBe(true);
  expect(label.className).toContain("data-disabled:text-muted-foreground");
});

test("a FieldError without children shows the form's message with its icon", async () => {
  const host = await render(
    <Form errors={{ name: "That name is taken." }}>
      <Field name="name">
        <FieldLabel>Workspace name</FieldLabel>
        <Input defaultValue="Perception Labs" />
        <FieldError />
      </Field>
    </Form>,
  );
  const error = host.querySelector("[data-slot=field-error]")!;
  expect(error.textContent).toBe("That name is taken.");
  expect(error.querySelector("svg")).not.toBeNull();
});
