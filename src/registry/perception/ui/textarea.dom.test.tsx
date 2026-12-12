// @vitest-environment happy-dom
import { Field } from "@base-ui/react/field";
import { act, type KeyboardEvent } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { Textarea } from "./textarea";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function render(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(node));
  return host;
}

/** A form whose submissions are counted, holding the given textarea. */
async function form(textarea: React.ReactNode) {
  const onSubmit = vi.fn((event: Event) => event.preventDefault());
  const host = await render(<form>{textarea}</form>);
  host.querySelector("form")!.addEventListener("submit", onSubmit);
  return { onSubmit, textarea: host.querySelector("textarea")! };
}

async function press(target: HTMLElement, init: KeyboardEventInit) {
  const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
  await act(async () => target.dispatchEvent(event));
  return event;
}

test("Cmd+Enter and Ctrl+Enter submit the form", async () => {
  const { onSubmit, textarea } = await form(<Textarea />);
  await press(textarea, { key: "Enter", metaKey: true });
  await press(textarea, { key: "Enter", ctrlKey: true });
  expect(onSubmit).toHaveBeenCalledTimes(2);
});

test("plain Enter inserts a newline and does not submit", async () => {
  const { onSubmit, textarea } = await form(<Textarea />);
  const event = await press(textarea, { key: "Enter" });
  expect(onSubmit).not.toHaveBeenCalled();
  expect(event.defaultPrevented).toBe(false);
});

test("a caller that prevents default keeps the form from submitting", async () => {
  const onKeyDown = vi.fn((event: KeyboardEvent<HTMLTextAreaElement>) => event.preventDefault());
  const { onSubmit, textarea } = await form(<Textarea onKeyDown={onKeyDown} />);
  await press(textarea, { key: "Enter", metaKey: true });
  expect(onKeyDown).toHaveBeenCalledOnce();
  expect(onSubmit).not.toHaveBeenCalled();
});

test("inside a Field, the label focuses it and the description describes it", async () => {
  const host = await render(
    <Field.Root>
      <Field.Label>Description</Field.Label>
      <Textarea />
      <Field.Description>Shown on the workspace card.</Field.Description>
    </Field.Root>,
  );
  const textarea = host.querySelector("textarea")!;
  const label = host.querySelector("label")!;
  expect(label.htmlFor).toBe(textarea.id);
  const description = host.querySelector("p")!;
  expect(textarea.getAttribute("aria-describedby")).toContain(description.id);
});
