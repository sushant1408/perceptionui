// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ThemeFollow } from "@/components/site/theme-follow";
import { useThemeChoice } from "@/components/site/reveal";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let osDark = false;
let listeners: (() => void)[] = [];
beforeEach(() => {
  osDark = false;
  listeners = [];
  localStorage.clear();
  vi.stubGlobal("matchMedia", (query: string) => ({
    get matches() {
      return query.includes("dark") ? osDark : false;
    },
    addEventListener: (_: string, fn: () => void) => listeners.push(fn),
    removeEventListener: () => {},
  }));
  document.documentElement.dataset.theme = "dark";
  document.documentElement.classList.add("dark");
});

const roots: Root[] = [];
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

async function mount(node: React.ReactNode) {
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  roots.push(root);
  await act(async () => root.render(node));
}

const shown = () => document.documentElement.dataset.theme;

test("on System, a change on the computer changes the page", async () => {
  localStorage.setItem("theme", "system");
  await mount(<ThemeFollow />);
  osDark = false;
  await act(async () => listeners.forEach((l) => l()));
  expect(shown()).toBe("light");
  expect(document.documentElement.classList.contains("dark")).toBe(false);
});

test("on Dark, a change on the computer leaves the page alone", async () => {
  localStorage.setItem("theme", "dark");
  await mount(<ThemeFollow />);
  await act(async () => listeners.forEach((l) => l()));
  expect(shown()).toBe("dark");
});

test("a choice made in another tab reaches this page", async () => {
  await mount(<ThemeFollow />);
  await act(async () => {
    window.dispatchEvent(new StorageEvent("storage", { key: "theme", newValue: "light" }));
  });
  expect(shown()).toBe("light");
  await act(async () => {
    window.dispatchEvent(new StorageEvent("storage", { key: "install", newValue: "manual" }));
  });
  expect(shown()).toBe("light");
});

function Probe() {
  return <output>{useThemeChoice() ?? ""}</output>;
}
const choice = () => document.querySelector("output")?.textContent;

test("useThemeChoice reads the saved choice and follows other tabs", async () => {
  localStorage.setItem("theme", "system");
  await mount(<Probe />);
  expect(choice()).toBe("system");
  await act(async () => {
    localStorage.setItem("theme", "light");
    window.dispatchEvent(new StorageEvent("storage", { key: "theme", newValue: "light" }));
  });
  expect(choice()).toBe("light");
});
