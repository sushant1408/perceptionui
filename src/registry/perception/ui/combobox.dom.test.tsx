// @vitest-environment happy-dom
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { expectPopupLook } from "../../popup-look";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "./combobox";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
});

const wait = (ms: number) => act(async () => new Promise((resolve) => setTimeout(resolve, ms)));
const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"];
const visibleItems = () => [...document.querySelectorAll<HTMLElement>("[data-slot=combobox-item]")].map((item) => item.textContent);
const popup = () => document.querySelector<HTMLElement>("[data-slot=combobox-content]");
const empty = () => document.querySelector<HTMLElement>("[data-slot=combobox-empty]");

function Single({ showClear = false }: { showClear?: boolean }) {
  return (
    <Combobox items={frameworks} name="framework">
      <ComboboxInput placeholder="Select a framework" showClear={showClear} />
      <ComboboxContent>
        <ComboboxEmpty>No frameworks found.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

function Multiple() {
  return (
    <Combobox items={frameworks} multiple defaultValue={["Next.js", "Remix"]}>
      <ComboboxChips>
        <ComboboxValue>
          {(values: string[]) =>
            values.map((value) => (
              <ComboboxChip key={value} aria-label={value}>
                {value}
              </ComboboxChip>
            ))
          }
        </ComboboxValue>
        <ComboboxChipsInput placeholder="Add a framework" />
      </ComboboxChips>
      <ComboboxContent>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

async function mount(node: ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  roots.push(root);
  await act(async () => root.render(node));
  return host.querySelector<HTMLInputElement>("input")!;
}

async function type(input: HTMLInputElement, text: string) {
  await act(async () => {
    input.focus();
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    setter.call(input, text);
    input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: text }));
  });
  await wait(60);
}

async function key(target: Element, name: string) {
  await act(async () => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));
  });
  await wait(40);
}

test("typing filters the list", async () => {
  const input = await mount(<Single />);
  await type(input, "nu");
  expect(visibleItems()).toEqual(["Nuxt.js"]);
});

test("no matches shows the empty text", async () => {
  const input = await mount(<Single />);
  await type(input, "zzz");
  expect(visibleItems()).toEqual([]);
  // Base UI appends a word joiner to the live region's text.
  expect(empty()?.textContent?.replace(/\u2060/g, "")).toBe("No frameworks found.");
});

test("Enter picks the highlighted item and the input shows it", async () => {
  const input = await mount(<Single />);
  await type(input, "rem");
  await key(input, "ArrowDown");
  await key(input, "Enter");
  await wait(200);
  expect(input.value).toBe("Remix");
});

test("typing a value that isn't listed leaves no selection on blur", async () => {
  const input = await mount(<Single />);
  await type(input, "Gatsby");
  await act(async () => {
    input.blur();
    input.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
  });
  await wait(200);
  // The form gets nothing: free text isn't a choice.
  expect(document.querySelector<HTMLInputElement>("input[name=framework]")?.value).toBe("");
});

test("the clear button empties it, shows every item and keeps focus in the input", async () => {
  const input = await mount(<Single showClear />);
  await type(input, "rem");
  await key(input, "ArrowDown");
  await key(input, "Enter");
  await wait(200);
  expect(input.value).toBe("Remix");
  const clear = document.querySelector<HTMLElement>("[data-slot=combobox-clear]")!;
  await act(async () => clear.click());
  await wait(100);
  expect(input.value).toBe("");
  expect(document.activeElement).toBe(input);
  await key(input, "ArrowDown");
  await wait(60);
  expect(visibleItems()).toEqual(frameworks);
});

test("in multiple mode Backspace in an empty input removes the last chip", async () => {
  const input = await mount(<Multiple />);
  const chips = () => [...document.querySelectorAll("[data-slot=combobox-chip]")].map((chip) => chip.getAttribute("aria-label"));
  expect(chips()).toEqual(["Next.js", "Remix"]);
  await act(async () => input.focus());
  await key(input, "Backspace");
  await wait(60);
  expect(chips()).toEqual(["Next.js"]);
});

test("the open popup has the popup look", async () => {
  const input = await mount(<Single />);
  await type(input, "n");
  expectPopupLook(popup()!, { item: document.querySelector("[data-slot=combobox-item]")! });
});
