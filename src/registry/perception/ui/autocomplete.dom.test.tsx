// @vitest-environment happy-dom
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import AutocompleteAsync from "@/registry/perception/examples/autocomplete-async";
import { expectPopupLook } from "../../popup-look";
import { Autocomplete, AutocompleteContent, AutocompleteEmpty, AutocompleteInput, AutocompleteItem, AutocompleteList } from "./autocomplete";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
});

const wait = (ms: number) => act(async () => new Promise((resolve) => setTimeout(resolve, ms)));
const tags = ["feature", "fix", "bug", "docs", "design", "deploy"];
const items = () => [...document.querySelectorAll<HTMLElement>("[data-slot=autocomplete-item]")].map((item) => item.textContent);

function Tags({ mode }: { mode?: "list" | "both" }) {
  return (
    <Autocomplete items={tags} mode={mode}>
      <AutocompleteInput placeholder="Search tags" />
      <AutocompleteContent>
        <AutocompleteEmpty>No tags found.</AutocompleteEmpty>
        <AutocompleteList>
          {(tag: string) => (
            <AutocompleteItem key={tag} value={tag}>
              {tag}
            </AutocompleteItem>
          )}
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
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

test("typing shows suggestions and Enter fills the input with the highlighted one", async () => {
  const input = await mount(<Tags />);
  await type(input, "de");
  expect(items()).toEqual(["design", "deploy"]);
  await key(input, "ArrowDown");
  await key(input, "Enter");
  await wait(100);
  expect(input.value).toBe("design");
});

test("free text stays when nothing is picked", async () => {
  const input = await mount(<Tags />);
  await type(input, "performance");
  await key(input, "Escape");
  await act(async () => input.blur());
  await wait(100);
  expect(input.value).toBe("performance");
});

test("inline mode completes the typed text with the highlighted suggestion", async () => {
  const input = await mount(<Tags mode="both" />);
  await type(input, "dep");
  await key(input, "ArrowDown");
  expect(input.value).toBe("deploy");
});

test("the async example shows Searching... then results", async () => {
  const input = await mount(<AutocompleteAsync />);
  await type(input, "but");
  const status = () => document.querySelector("[data-slot=autocomplete-status]")?.textContent?.replace(/⁠/g, "");
  expect(status()).toContain("Searching...");
  await wait(500);
  expect(status()).toMatch(/\d+ results?/);
  expect(items().length).toBeGreaterThan(0);
});

test("the open popup has the popup look", async () => {
  const input = await mount(<Tags />);
  await type(input, "d");
  expectPopupLook(document.querySelector("[data-slot=autocomplete-content]")!, {
    item: document.querySelector("[data-slot=autocomplete-item]")!,
  });
});
