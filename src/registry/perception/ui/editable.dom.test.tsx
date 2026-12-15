// @vitest-environment happy-dom
import { act, useState } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import {
  Editable,
  EditableCancel,
  EditableError,
  EditableInput,
  EditablePreview,
  EditableSubmit,
  EditableTextarea,
  EditableTrigger,
} from "./editable";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function render(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(node));
  return {
    host,
    preview: () => host.querySelector<HTMLElement>("[data-slot=editable-preview]"),
    field: () => host.querySelector<HTMLInputElement & HTMLTextAreaElement>("[data-slot=editable-input], [data-slot=editable-textarea]"),
    root: () => host.querySelector<HTMLElement>("[data-slot=editable]")!,
  };
}

const key = (target: Element, name: string, init: KeyboardEventInit = {}) =>
  act(async () => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true, ...init }));
  });

const type = (field: HTMLInputElement | HTMLTextAreaElement, value: string) =>
  act(async () => {
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value")!.set!;
    setter.call(field, value);
    field.dispatchEvent(new Event("input", { bubbles: true }));
  });

const blurTo = (target: HTMLElement) =>
  act(async () => {
    target.focus();
  });

function Title(props: Partial<React.ComponentProps<typeof Editable>>) {
  return (
    <>
      <Editable defaultValue="Q3 launch plan" aria-label="Project name" {...props}>
        <EditablePreview />
        <EditableInput />
        <EditableError>Give the project a name.</EditableError>
      </Editable>
      <button type="button">Elsewhere</button>
    </>
  );
}

test("click, Enter and F2 start editing, with the text selected", async () => {
  for (const start of ["click", "Enter", "F2"]) {
    const { preview, field, host } = await render(<Title />);
    if (start === "click") await act(async () => preview()!.click());
    else await key(preview()!, start);
    expect(field(), start).not.toBeNull();
    expect(document.activeElement, start).toBe(field());
    expect(field()!.value).toBe("Q3 launch plan");
    expect([field()!.selectionStart, field()!.selectionEnd], start).toEqual([0, 14]);
    expect(host.querySelector("[data-slot=editable]")!.hasAttribute("data-editing")).toBe(true);
    document.body.innerHTML = "";
  }
});

test("the field sizes to a hidden copy of its text", async () => {
  const { preview, field, host } = await render(<Title />);
  await act(async () => preview()!.click());
  await type(field()!, "Q3 launch plan, revised");
  const sizer = host.querySelector<HTMLElement>("[data-slot=editable-sizer]")!;
  expect(sizer.getAttribute("aria-hidden")).toBe("true");
  expect(sizer.className).toContain("invisible");
  expect(sizer.textContent).toBe("Q3 launch plan, revised");
  expect(preview()).toBeNull();
});

test("on touch, the field's text is at least 16px, in one line or many, so iOS doesn't zoom", async () => {
  for (const Field of [EditableInput, EditableTextarea]) {
    const { preview, host } = await render(
      <Editable defaultValue="Q3 launch plan" aria-label="Project name">
        <EditablePreview />
        <Field />
      </Editable>,
    );
    await act(async () => preview()!.click());
    const wrapper = host.querySelector<HTMLElement>("[data-slot=editable-field]")!;
    expect(wrapper.className.split(" "), Field.name).toContain("pointer-coarse:text-[max(1em,1rem)]");
  }
});

test("a long one-line field never grows past its box: its text scrolls inside instead", async () => {
  const { preview, host } = await render(<Title />);
  await act(async () => preview()!.click());
  // Grid items default to their content's width as a minimum; without min-w-0 the hidden copy
  // of a long title would push the field wider than its container.
  for (const slot of ["editable-sizer", "editable-input"]) {
    expect(host.querySelector(`[data-slot=${slot}]`)!.className.split(" "), slot).toContain("min-w-0");
  }
});

test("dblclick mode ignores a single click", async () => {
  const { preview, field } = await render(<Title activationMode="dblclick" />);
  await act(async () => preview()!.click());
  expect(field()).toBeNull();
  await act(async () => {
    preview()!.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
  });
  expect(field()).not.toBeNull();
});

test("focus mode starts on focus", async () => {
  const { preview, field } = await render(<Title activationMode="focus" />);
  await act(async () => preview()!.focus());
  expect(field()).not.toBeNull();
});

test("Enter submits and focus returns to the preview", async () => {
  const onSubmit = vi.fn();
  const onValueChange = vi.fn();
  const { preview, field } = await render(<Title onSubmit={onSubmit} onValueChange={onValueChange} />);
  await act(async () => preview()!.click());
  await type(field()!, "Q4 launch plan");
  await key(field()!, "Enter");
  expect(field()).toBeNull();
  expect(preview()!.textContent).toBe("Q4 launch plan");
  expect(document.activeElement).toBe(preview());
  expect(onSubmit).toHaveBeenCalledWith("Q4 launch plan");
  expect(onValueChange).toHaveBeenCalledWith("Q4 launch plan");
});

test("Escape cancels, restores the old value and calls onCancel", async () => {
  const onCancel = vi.fn();
  const onSubmit = vi.fn();
  const { preview, field } = await render(<Title onCancel={onCancel} onSubmit={onSubmit} />);
  await act(async () => preview()!.click());
  await type(field()!, "Something else");
  await key(field()!, "Escape");
  expect(field()).toBeNull();
  expect(preview()!.textContent).toBe("Q3 launch plan");
  expect(document.activeElement).toBe(preview());
  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onSubmit).not.toHaveBeenCalled();
});

test("blur submits in both and blur modes, and leaves focus where it went", async () => {
  for (const submitMode of ["both", "blur"] as const) {
    const { preview, field, host } = await render(<Title submitMode={submitMode} />);
    await act(async () => preview()!.click());
    await type(field()!, "Renamed");
    const elsewhere = [...host.querySelectorAll("button")].find((b) => b.textContent === "Elsewhere")!;
    await blurTo(elsewhere);
    expect(field(), submitMode).toBeNull();
    expect(preview()!.textContent).toBe("Renamed");
    expect(document.activeElement).toBe(elsewhere);
    document.body.innerHTML = "";
  }
});

test("with submitMode enter, leaving keeps the draft and the field open", async () => {
  const { preview, field, host } = await render(<Title submitMode="enter" />);
  await act(async () => preview()!.click());
  await type(field()!, "Half-typed name");
  await blurTo([...host.querySelectorAll("button")].find((b) => b.textContent === "Elsewhere")!);
  expect(field()).not.toBeNull();
  expect(field()!.value).toBe("Half-typed name");
});

test("with submitMode blur, Enter does not submit", async () => {
  const { preview, field } = await render(<Title submitMode="blur" />);
  await act(async () => preview()!.click());
  await key(field()!, "Enter");
  expect(field()).not.toBeNull();
});

test("an empty required value doesn't save: the field stays open and invalid, with the error", async () => {
  const onSubmit = vi.fn();
  const { preview, field, host, root } = await render(<Title required onSubmit={onSubmit} />);
  await act(async () => preview()!.click());
  await type(field()!, "   ");
  await key(field()!, "Enter");
  expect(field()).not.toBeNull();
  expect(field()!.getAttribute("aria-invalid")).toBe("true");
  expect(root().hasAttribute("data-invalid")).toBe(true);
  const error = host.querySelector<HTMLElement>("[data-slot=editable-error]")!;
  expect(error.textContent).toBe("Give the project a name.");
  expect(field()!.getAttribute("aria-describedby")).toBe(error.id);
  expect(onSubmit).not.toHaveBeenCalled();
  await type(field()!, "Named");
  await key(field()!, "Enter");
  expect(field()).toBeNull();
  expect(host.querySelector("[data-slot=editable-error]")!.textContent).toBe("");
});

test("maxLength reaches the field", async () => {
  const { preview, field } = await render(<Title maxLength={40} />);
  await act(async () => preview()!.click());
  expect(field()!.maxLength).toBe(40);
});

test("the textarea submits with Cmd or Ctrl+Enter, and Enter adds a line", async () => {
  const onSubmit = vi.fn();
  const { preview, field } = await render(
    <Editable defaultValue="Two lines" aria-label="Description" onSubmit={onSubmit}>
      <EditablePreview />
      <EditableTextarea />
    </Editable>,
  );
  await act(async () => preview()!.click());
  await key(field()!, "Enter");
  expect(field()).not.toBeNull();
  expect(onSubmit).not.toHaveBeenCalled();
  await key(field()!, "Enter", { metaKey: true });
  expect(field()).toBeNull();
  await act(async () => preview()!.click());
  await key(field()!, "Enter", { ctrlKey: true });
  expect(onSubmit).toHaveBeenCalledTimes(2);
});

test("trigger, submit and cancel buttons do their jobs", async () => {
  const { host, field, preview } = await render(
    <Editable defaultValue="Q3 launch plan" aria-label="Project name">
      <EditablePreview />
      <EditableInput />
      <EditableTrigger aria-label="Rename" />
      <EditableSubmit aria-label="Save name" />
      <EditableCancel aria-label="Cancel rename" />
    </Editable>,
  );
  const button = (label: string) => host.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`);
  expect(button("Save name")).toBeNull();
  await act(async () => button("Rename")!.click());
  expect(field()).not.toBeNull();
  expect(button("Rename")).toBeNull();
  await type(field()!, "Saved by button");
  // A press on submit must not blur-submit first: mousedown keeps focus in the field.
  const down = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
  button("Save name")!.dispatchEvent(down);
  expect(down.defaultPrevented).toBe(true);
  await act(async () => button("Save name")!.click());
  expect(preview()!.textContent).toBe("Saved by button");
  await act(async () => button("Rename")!.click());
  await type(field()!, "Thrown away");
  await act(async () => button("Cancel rename")!.click());
  expect(preview()!.textContent).toBe("Saved by button");
});

test("Tab moves between the field and its buttons without saving, so Cancel is reachable by keyboard", async () => {
  const { host, field, preview } = await render(
    <>
      <Editable defaultValue="Q3 launch plan" aria-label="Project name">
        <EditablePreview />
        <EditableInput />
        <EditableTrigger aria-label="Rename" />
        <EditableSubmit aria-label="Save name" />
        <EditableCancel aria-label="Cancel rename" />
      </Editable>
      <button type="button">Elsewhere</button>
    </>,
  );
  const button = (label: string) => host.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`);
  await act(async () => preview()!.click());
  await type(field()!, "Half typed");
  await blurTo(button("Save name")!);
  await blurTo(button("Cancel rename")!);
  expect(field()!.value).toBe("Half typed");
  expect(document.activeElement).toBe(button("Cancel rename"));
  await act(async () => button("Cancel rename")!.click());
  expect(preview()!.textContent).toBe("Q3 launch plan");

  // Leaving the whole thing from a button still saves, as leaving the field does.
  await act(async () => button("Rename")!.click());
  await type(field()!, "Renamed");
  await blurTo(button("Save name")!);
  await blurTo([...host.querySelectorAll("button")].find((b) => b.textContent === "Elsewhere")!);
  expect(preview()!.textContent).toBe("Renamed");
});

test("Safari's Enter that confirms an IME word doesn't save", async () => {
  const { preview, field } = await render(<Title />);
  await act(async () => preview()!.click());
  await type(field()!, "日本");
  // Safari reports the confirming Enter with isComposing false but keyCode 229.
  await key(field()!, "Enter", { keyCode: 229 } as KeyboardEventInit);
  expect(field()).not.toBeNull();
});

test("the error region stays in the accessibility tree while empty, so its message is announced", async () => {
  const { host } = await render(<Title required />);
  const region = host.querySelector<HTMLElement>("[data-slot=editable-error]")!;
  expect(region.getAttribute("aria-live")).toBe("polite");
  expect(region.className.split(" ")).not.toContain("empty:hidden");
  expect(region.className.split(" ")).toContain("empty:sr-only");
});

test("disabled and readOnly never start editing", async () => {
  for (const props of [{ disabled: true }, { readOnly: true }]) {
    const { preview, field } = await render(<Title {...props} />);
    await act(async () => preview()!.click());
    await key(preview()!, "Enter");
    expect(field(), JSON.stringify(props)).toBeNull();
    document.body.innerHTML = "";
  }
});

test("a controlled value follows the prop", async () => {
  function Controlled() {
    const [value, setValue] = useState("First");
    return (
      <Editable value={value} onValueChange={setValue} aria-label="Name">
        <EditablePreview />
        <EditableInput />
      </Editable>
    );
  }
  const { preview, field } = await render(<Controlled />);
  await act(async () => preview()!.click());
  await type(field()!, "Second");
  await key(field()!, "Enter");
  expect(preview()!.textContent).toBe("Second");
});

test("the input has no width of its own, so its text sets it, and it may reach as far as the text did", async () => {
  const { preview, field, host } = await render(<Title />);
  await act(async () => preview()!.click());
  // A browser input is about 20 characters wide by default; size 1 lets the hidden copy decide.
  expect(field()!.getAttribute("size")).toBe("1");
  // The text spends its 6px of padding each side outside the column, so the field may too.
  expect(host.querySelector("[data-slot=editable-field]")!.className).toContain("max-w-[calc(100%+0.75rem)]");
});

test("the textarea's box spans the column plus the padding the text spends outside it", async () => {
  const { preview, host } = await render(
    <Editable defaultValue="Two lines" aria-label="Description">
      <EditablePreview />
      <EditableTextarea />
    </Editable>,
  );
  await act(async () => preview()!.click());
  expect(host.querySelector("[data-slot=editable-field]")!.className).toContain("w-[calc(100%+0.75rem)]");
});

test("with buttons after it, the field and preview stop 8px short of them instead of bleeding under them", async () => {
  const { default: EditableButtons } = await import("../examples/editable-buttons");
  const { preview, host } = await render(<EditableButtons />);
  const classes = (element: Element) => element.className.split(" ");
  // The row's gap is 4px; the box keeps its 6px bleed on the left (so the text lines up) and takes a
  // 4px margin on the right while something follows it: 4 + 4 = 8px clear of the next button.
  expect(classes(host.querySelector("[data-slot=editable]")!)).toContain("gap-1");
  expect(classes(preview()!)).toEqual(expect.arrayContaining(["-ms-1.5", "-me-1.5", "not-last:me-1"]));
  expect(classes(preview()!)).not.toContain("-mx-1.5");
  await act(async () => preview()!.click());
  const field = host.querySelector("[data-slot=editable-field]")!;
  expect(classes(field)).toEqual(expect.arrayContaining(["-ms-1.5", "-me-1.5", "not-last:me-1"]));
  expect(classes(field)).not.toContain("-mx-1.5");
});
