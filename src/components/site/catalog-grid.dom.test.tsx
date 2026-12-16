// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test } from "vitest";
import type { CatalogEntry } from "@/lib/catalog";
import { families } from "@/lib/families";
import { CatalogGrid } from "./catalog-grid";
import { SKETCHES } from "./sketches";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const entry = (slug: string, title: string, section = "components"): CatalogEntry => ({
  title,
  description: `${title} description`,
  url: `/docs/${section}/${slug}`,
});

const components = [
  entry("accordion", "Accordion"),
  entry("alert", "Alert"),
  entry("dialog", "Dialog"),
  entry("drawer", "Drawer"),
  entry("input", "Input"),
];

let host: HTMLDivElement;
let root: Root;
beforeEach(() => {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const titles = () => [...host.querySelectorAll("li a")].map((link) => link.textContent?.trim());
const chip = (name: string) =>
  [...host.querySelectorAll<HTMLButtonElement>('[aria-label="Filter by family"] button')].find((button) =>
    button.textContent?.startsWith(name),
  )!;

test("every component and utility has a sketch", () => {
  const slugs = [...families.flatMap((family) => family.slugs), "morph", "scroll-fade"];
  expect(slugs.filter((slug) => !SKETCHES[slug])).toEqual([]);
});

test("each card shows its number, its family as a chip, and a link named by its title", () => {
  act(() => root.render(<CatalogGrid entries={components} searchLabel="Search components" />));
  const card = host.querySelector("li")!;
  expect(card.querySelector("a")?.textContent?.trim()).toBe("Accordion");
  expect(card.querySelector('[data-slot="card-number"]')?.textContent).toBe("01");
  expect(card.querySelector('[data-slot="family-chip"]')?.textContent).toBe("Display");
  expect(card.querySelector('[data-slot="sketch"]')?.getAttribute("aria-hidden")).toBe("true");
});

test("a family chip shows only that family, with the count, and All brings everything back", () => {
  act(() => root.render(<CatalogGrid entries={components} searchLabel="Search components" />));
  expect(chip("Overlays").textContent).toContain("2");
  act(() => chip("Overlays").click());
  expect(titles()).toEqual(["Dialog", "Drawer"]);
  expect(host.textContent).toContain("2 of 5");
  // Numbers stay with their component, so Dialog is still 03 when filtered.
  expect(host.querySelector('li [data-slot="card-number"]')?.textContent).toBe("03");
  act(() => chip("All").click());
  expect(titles()).toHaveLength(5);
});

test("search and a family chip narrow the grid together", () => {
  act(() => root.render(<CatalogGrid entries={components} searchLabel="Search components" />));
  act(() => chip("Overlays").click());
  const field = host.querySelector<HTMLInputElement>('input[type="search"]')!;
  act(() => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    set.call(field, "draw");
    field.dispatchEvent(new Event("input", { bubbles: true }));
  });
  expect(titles()).toEqual(["Drawer"]);
});

test("utilities have no families, so no chips", () => {
  act(() => root.render(<CatalogGrid entries={[entry("morph", "Morph", "utilities"), entry("scroll-fade", "Scroll Fade", "utilities")]} />));
  expect(host.querySelector('[aria-label="Filter by family"]')).toBeNull();
  expect(host.querySelector('[data-slot="family-chip"]')).toBeNull();
  expect(host.querySelectorAll('[data-slot="sketch"]')).toHaveLength(2);
});

test("a typed search shows our own clear button, which empties the field and refocuses it", () => {
  act(() => root.render(<CatalogGrid entries={components} searchLabel="Search components" />));
  const field = host.querySelector<HTMLInputElement>('input[type="search"]')!;
  expect(host.querySelector('[aria-label="Clear search"]')).toBeNull();
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(field, "zzz");
    field.dispatchEvent(new Event("input", { bubbles: true }));
  });
  act(() => host.querySelector<HTMLButtonElement>('[aria-label="Clear search"]')!.click());
  expect(field.value).toBe("");
  expect(document.activeElement).toBe(field);
  expect(titles()).toHaveLength(5);
});
