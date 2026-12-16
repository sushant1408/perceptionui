// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { ThemeSwitcher, type ThemeSwitcherOwnProps } from "./theme-switcher";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
});

async function mount(props: Partial<ThemeSwitcherOwnProps>) {
  const onValueChange = vi.fn();
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  roots.push(root);
  await act(async () => root.render(<ThemeSwitcher value="dark" onValueChange={onValueChange} {...props} />));
  return { host, onValueChange };
}

const wait = (ms: number) => act(async () => new Promise((resolve) => setTimeout(resolve, ms)));
const items = (host: HTMLElement) => [...host.querySelectorAll<HTMLButtonElement>("[data-theme-option]")];
const pressed = (host: HTMLElement) => items(host).map((b) => b.getAttribute("aria-pressed") === "true");
const visibleIcon = (el: Element) =>
  [...el.querySelectorAll("[data-theme-icon]")].filter((i) => !i.className.split(" ").includes("opacity-0")).map((i) => i.getAttribute("data-theme-icon"));

test("switch is a group named Theme of three icon-only items, with the value pressed", async () => {
  const { host } = await mount({});
  expect(host.querySelector("[role=group]")?.getAttribute("aria-label")).toBe("Theme");
  expect(items(host).map((b) => b.getAttribute("aria-label"))).toEqual(["System", "Light", "Dark"]);
  expect(items(host).map((b) => b.textContent)).toEqual(["", "", ""]);
  expect(pressed(host)).toEqual([false, false, true]);
});

test("switch is a fully rounded pill with the Tabs colors", async () => {
  const { host } = await mount({});
  const track = host.querySelector("[data-slot=theme-switcher]")!.className.split(" ");
  expect(track).toEqual(expect.arrayContaining(["rounded-full", "bg-muted", "p-[3px]"]));
  expect(track.some((c) => /(^|:)ring/.test(c))).toBe(false);
  // In dark, --muted equals --card, so a solid muted track vanishes on a card: it's a translucent tint instead.
  expect(track).toContain("dark:bg-foreground/[0.07]");
  const thumb = host.querySelector("[data-slot=theme-switcher-thumb]")!;
  expect(thumb.className.split(" ")).toEqual(expect.arrayContaining(["rounded-full", "bg-background", "dark:bg-foreground/15", "motion-reduce:transition-none"]));
});

test("the thumb moves with translate and width, never left", async () => {
  const { host } = await mount({});
  const thumb = host.querySelector<HTMLElement>("[data-slot=theme-switcher-thumb]")!;
  expect(thumb.style.left).toBe("");
  expect(thumb.className).toContain("transition-[translate,width]");
  expect(thumb.className).toContain("translate-x-(--thumb-x)");
  expect(thumb.className).toContain("w-(--thumb-w)");
});

test("clicking Light reports it once; clicking the pressed Dark reports nothing and keeps it pressed", async () => {
  const { host, onValueChange } = await mount({});
  await act(async () => items(host)[1].click());
  expect(onValueChange).toHaveBeenCalledTimes(1);
  expect(onValueChange.mock.calls[0][0]).toBe("light");
  onValueChange.mockClear();
  await act(async () => items(host)[2].click());
  expect(onValueChange).not.toHaveBeenCalled();
  expect(pressed(host)).toEqual([false, false, true]);
});

test("cycle names the theme and the next one, moves to it, and shows the chosen icon", async () => {
  const { host, onValueChange } = await mount({ variant: "cycle", value: "system", resolvedTheme: "dark" });
  const button = host.querySelector<HTMLButtonElement>("[data-slot=theme-switcher-trigger]")!;
  expect(button.getAttribute("aria-label")).toBe("Theme: System. Switch to Light.");
  expect(visibleIcon(button)).toEqual(["system"]);
  await act(async () => button.click());
  expect(onValueChange.mock.calls[0][0]).toBe("light");
});

test("cycle starts from the first theme when the value isn't one of them", async () => {
  const { host, onValueChange } = await mount({ variant: "cycle", value: "system", themes: ["light", "dark"] });
  await act(async () => host.querySelector<HTMLButtonElement>("[data-slot=theme-switcher-trigger]")!.click());
  expect(onValueChange.mock.calls[0][0]).toBe("light");
});

test("menu names the theme, lists Light, Dark, System with the value checked, and reports a choice", async () => {
  const { host, onValueChange } = await mount({ variant: "menu" });
  const trigger = host.querySelector<HTMLButtonElement>("[data-slot=theme-switcher-trigger]")!;
  expect(trigger.getAttribute("aria-label")).toBe("Theme: Dark");
  await act(async () => trigger.click());
  await wait(20);
  const radios = [...document.querySelectorAll<HTMLElement>("[role=menuitemradio]")];
  expect(radios.map((r) => r.textContent)).toEqual(["Light", "Dark", "System"]);
  expect(radios.map((r) => r.getAttribute("aria-checked"))).toEqual(["false", "true", "false"]);
  await act(async () => radios[2].click());
  expect(onValueChange.mock.calls[0][0]).toBe("system");
});

test("menu's trigger shows the theme on screen: Sun for System on a light page", async () => {
  const { host } = await mount({ variant: "menu", value: "system", resolvedTheme: "light" });
  expect(visibleIcon(host.querySelector("[data-slot=theme-switcher-trigger]")!)).toEqual(["light"]);
});

test("an unknown theme gets its name and the Palette icon", async () => {
  const { host } = await mount({ themes: ["light", "dark", "ocean"] });
  const ocean = items(host)[2];
  expect(ocean.getAttribute("aria-label")).toBe("Ocean");
  expect(ocean.querySelector(".lucide-palette")).not.toBeNull();
});

test("every stacked icon has a reduced-motion path", async () => {
  const { host } = await mount({ variant: "cycle" });
  const icons = [...host.querySelectorAll("[data-theme-icon]")];
  expect(icons.length).toBe(3);
  for (const icon of icons) expect(icon.className).toContain("motion-reduce:transition-none");
});

test("the thumb moves to the pressed item again when the track resizes", async () => {
  let resized: (() => void) | undefined;
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resized = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  const { host } = await mount({});
  const dark = items(host)[2];
  // Hidden at first (offsets 0), then shown: the item now sits 64px in, 32px wide.
  Object.defineProperty(dark, "offsetLeft", { configurable: true, get: () => 67 });
  Object.defineProperty(dark, "offsetWidth", { configurable: true, get: () => 32 });
  await act(async () => resized?.());
  const thumb = host.querySelector<HTMLElement>("[data-slot=theme-switcher-thumb]")!;
  expect(thumb.style.getPropertyValue("--thumb-x")).toBe("64px");
  expect(thumb.style.getPropertyValue("--thumb-w")).toBe("32px");
  vi.unstubAllGlobals();
});

test("a value outside the themes presses nothing, by state or by look", async () => {
  const { host } = await mount({ value: "system", themes: ["light", "dark"] });
  expect(pressed(host)).toEqual([false, false]);
  for (const item of items(host)) expect(item.className).not.toMatch(/(^| )(not-)?dark:text-foreground/);
});

test("the menu example lets the page pick Sun or Moon on System", () => {
  const source = readFileSync("src/registry/perception/examples/theme-switcher-menu.tsx", "utf8");
  expect(source).toMatch(/resolvedTheme=\{theme === "system" \? undefined : \(?theme/);
});
