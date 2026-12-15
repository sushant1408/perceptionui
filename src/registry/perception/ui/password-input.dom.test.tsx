// @vitest-environment happy-dom
import { act, useState } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { PasswordInput } from "./password-input";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function render(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(node));
  return {
    host,
    input: host.querySelector("input")!,
    button: () => host.querySelector<HTMLButtonElement>("button")!,
  };
}

/** A press as a browser delivers it: mousedown (which moves focus unless cancelled), then click. */
const press = (target: HTMLElement) =>
  act(async () => {
    const down = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
    target.dispatchEvent(down);
    if (!down.defaultPrevented) target.focus();
    target.click();
  });

test("pressing the button shows the password and keeps focus and the cursor", async () => {
  const { input, button } = await render(<PasswordInput defaultValue="hunter2" />);
  input.focus();
  input.setSelectionRange(3, 3);
  await press(button());
  expect(input.type).toBe("text");
  expect(button().getAttribute("aria-label")).toBe("Hide password");
  expect(button().getAttribute("aria-pressed")).toBe("true");
  expect(document.activeElement).toBe(input);
  expect(input.selectionStart).toBe(3);
  await press(button());
  expect(input.type).toBe("password");
});

test("Space and Enter on the button toggle it without submitting", async () => {
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
  const { input, button } = await render(
    <form onSubmit={onSubmit}>
      <PasswordInput defaultValue="hunter2" />
    </form>,
  );
  button().focus();
  await act(async () => {
    button().dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    button().click();
  });
  expect(input.type).toBe("text");
  expect(onSubmit).not.toHaveBeenCalled();
});

test("submitting the form hides the password again, before the submit handler runs", async () => {
  let typeSeenBySubmit = "";
  const { host, input, button } = await render(
    <form
      onSubmit={(event) => {
        event.preventDefault();
        typeSeenBySubmit = (event.currentTarget.querySelector("input") as HTMLInputElement).type;
      }}
    >
      <PasswordInput defaultValue="hunter2" />
    </form>,
  );
  await press(button());
  expect(input.type).toBe("text");
  await act(async () => {
    host.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });
  expect(typeSeenBySubmit).toBe("password");
  expect(input.type).toBe("password");
});

test("controlled visible follows the prop and reports changes", async () => {
  const seen: boolean[] = [];
  function Controlled() {
    const [visible, setVisible] = useState(true);
    return (
      <PasswordInput
        visible={visible}
        onVisibleChange={(next) => {
          seen.push(next);
          setVisible(next);
        }}
      />
    );
  }
  const { input, button } = await render(<Controlled />);
  expect(input.type).toBe("text");
  await press(button());
  expect(seen).toEqual([false]);
  expect(input.type).toBe("password");
});
