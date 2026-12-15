// @vitest-environment happy-dom
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { expectPopupLook } from "../../popup-look";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./dialog";
import { Field, FieldLabel } from "./field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
});

const wait = (ms: number) => act(async () => new Promise((resolve) => setTimeout(resolve, ms)));
const popup = () => document.querySelector<HTMLElement>("[data-slot=select-content]");
// Base UI keeps a Select's list mounted after it first opens, so "closed" means no data-open.
const isOpen = () => popup()?.hasAttribute("data-open") ?? false;
const items = () => [...document.querySelectorAll<HTMLElement>("[data-slot=select-item]")];
const highlighted = () => document.querySelector<HTMLElement>("[data-slot=select-item][data-highlighted]");

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "blueberry", label: "Blueberry" },
  { value: "grapes", label: "Grapes" },
  { value: "pineapple", label: "Pineapple" },
];

function FruitSelect() {
  return (
    <Field>
      <FieldLabel>Fruit</FieldLabel>
      <Select items={fruits}>
        <SelectTrigger>
          <SelectValue placeholder="Select a fruit" />
        </SelectTrigger>
        <SelectContent>
          {fruits.map((fruit) => (
            <SelectItem key={fruit.value} value={fruit.value}>
              {fruit.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

async function mount(node: ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  roots.push(root);
  await act(async () => root.render(node));
  return host;
}

async function key(target: Element, name: string) {
  await act(async () => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));
    target.dispatchEvent(new KeyboardEvent("keyup", { key: name, bubbles: true, cancelable: true }));
  });
  await wait(30);
}

async function openWithKeyboard() {
  const host = await mount(<FruitSelect />);
  const trigger = host.querySelector<HTMLElement>("[data-slot=select-trigger]")!;
  await act(async () => trigger.focus());
  await key(trigger, "ArrowDown");
  await wait(50);
  return trigger;
}

test("ArrowDown opens it, arrows move, Enter picks and the trigger shows the choice", async () => {
  const trigger = await openWithKeyboard();
  expect(isOpen()).toBe(true);
  const start = highlighted();
  await key(document.activeElement!, "ArrowDown");
  expect(highlighted()).not.toBe(start);
  const choice = highlighted()!.textContent;
  await key(document.activeElement!, "Enter");
  await wait(300);
  expect(trigger.textContent).toContain(choice);
});

test("typeahead jumps to the first item starting with the typed letter", async () => {
  await openWithKeyboard();
  await key(document.activeElement!, "g");
  expect(highlighted()?.textContent).toBe("Grapes");
});

test("Escape closes it and focus returns to the trigger", async () => {
  const trigger = await openWithKeyboard();
  expect(isOpen()).toBe(true);
  await key(document.activeElement!, "Escape");
  await wait(300);
  expect(isOpen()).toBe(false);
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(trigger);
});

test("the FieldLabel names the trigger", async () => {
  const host = await mount(<FruitSelect />);
  const trigger = host.querySelector<HTMLElement>("[data-slot=select-trigger]")!;
  const label = host.querySelector<HTMLElement>("[data-slot=field-label]")!;
  const ids = (trigger.getAttribute("aria-labelledby") ?? "").split(" ");
  expect(ids).toContain(label.id);
});

test("the open popup and its items have the popup look", async () => {
  await openWithKeyboard();
  expectPopupLook(popup()!, { item: items()[0] });
});

test("inside a Dialog, Escape closes the Select and leaves the Dialog open", async () => {
  const host = await mount(
    <Dialog>
      <DialogTrigger>Edit</DialogTrigger>
      <DialogContent>
        <DialogTitle>Edit</DialogTitle>
        <FruitSelect />
      </DialogContent>
    </Dialog>,
  );
  await act(async () => host.querySelector<HTMLElement>("[data-slot=dialog-trigger]")!.click());
  await wait(100);
  const trigger = document.querySelector<HTMLElement>("[data-slot=select-trigger]")!;
  await act(async () => trigger.focus());
  await key(trigger, "ArrowDown");
  await wait(50);
  expect(isOpen()).toBe(true);
  await key(document.activeElement!, "Escape");
  await wait(400);
  expect(isOpen()).toBe(false);
  expect(document.querySelector("[data-slot=dialog-content]")?.hasAttribute("data-open")).toBe(true);
});

test("a height given to the popup caps the list inside it, so nothing is clipped below the scroll arrow", async () => {
  await openWithKeyboard();
  const classes = (element: Element | null) => element?.className.split(" ") ?? [];
  // The popup is a column with the window as its default cap; the list may shrink to fit it, so a
  // className like max-h-72 on SelectContent limits what scrolls, not just what shows.
  expect(classes(popup())).toEqual(expect.arrayContaining(["flex", "flex-col", "max-h-(--available-height)"]));
  expect(classes(document.querySelector("[data-slot=select-list]"))).toContain("min-h-0");
});
