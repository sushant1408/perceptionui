// @vitest-environment happy-dom
import { act, useLayoutEffect } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ThemeProvider, themeScript, useTheme, type ThemeProviderProps } from "./theme-provider";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let osDark = false;
let listeners: (() => void)[] = [];
beforeEach(() => {
  osDark = false;
  listeners = [];
  localStorage.clear();
  document.documentElement.className = "";
  document.documentElement.removeAttribute("style");
  vi.stubGlobal("matchMedia", (query: string) => ({
    get matches() {
      return query.includes("dark") ? osDark : false;
    },
    media: query,
    addEventListener: (_: string, fn: () => void) => listeners.push(fn),
    removeEventListener: (_: string, fn: () => void) => (listeners = listeners.filter((l) => l !== fn)),
  }));
});

const roots: Root[] = [];
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const seen: { current: ReturnType<typeof useTheme> | null } = { current: null };
function Probe() {
  const theme = useTheme();
  useLayoutEffect(() => {
    seen.current = theme;
  });
  return null;
}
const api = new Proxy({} as ReturnType<typeof useTheme>, { get: (_, key) => seen.current![key as keyof ReturnType<typeof useTheme>] });

async function mount(props: Partial<ThemeProviderProps> = {}) {
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  roots.push(root);
  await act(async () =>
    root.render(
      <ThemeProvider {...props}>
        <Probe />
      </ThemeProvider>,
    ),
  );
}

const html = document.documentElement;
const isDark = () => html.classList.contains("dark");

test("a stored dark theme puts .dark and a dark color-scheme on <html>", async () => {
  localStorage.setItem("theme", "dark");
  await mount();
  expect(api.theme).toBe("dark");
  expect(api.resolvedTheme).toBe("dark");
  expect(isDark()).toBe(true);
  expect(html.style.colorScheme).toBe("dark");
});

test("with nothing stored it follows the computer, and the theme is system", async () => {
  osDark = true;
  await mount();
  expect(api.theme).toBe("system");
  expect(api.resolvedTheme).toBe("dark");
  expect(isDark()).toBe(true);
});

test("on system, a change on the computer flips the page", async () => {
  await mount();
  expect(isDark()).toBe(false);
  osDark = true;
  await act(async () => listeners.forEach((l) => l()));
  expect(isDark()).toBe(true);
  expect(api.resolvedTheme).toBe("dark");
});

test("setTheme stores the choice and applies it", async () => {
  localStorage.setItem("theme", "dark");
  await mount();
  await act(async () => api.setTheme("light"));
  expect(localStorage.getItem("theme")).toBe("light");
  expect(isDark()).toBe(false);
  expect(api.theme).toBe("light");
});

test("a change in another tab updates the theme", async () => {
  await mount();
  await act(async () => {
    localStorage.setItem("theme", "dark");
    window.dispatchEvent(new StorageEvent("storage", { key: "theme", newValue: "dark" }));
  });
  expect(api.theme).toBe("dark");
  expect(isDark()).toBe(true);
});

test("storage that throws still lets the choice apply for this page view", async () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  // Its own key: the refused choice lives in memory for the rest of this page view.
  await mount({ storageKey: "blocked" });
  await act(async () => api.setTheme("dark"));
  expect(api.theme).toBe("dark");
  expect(isDark()).toBe(true);
});

test("useTheme outside the provider throws", () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  expect(() => act(() => root.render(<Probe />))).toThrow("useTheme must be used inside ThemeProvider");
});

test("disableTransitionOnChange turns transitions off for the switch, then back on", async () => {
  await mount({ disableTransitionOnChange: true });
  const added: string[] = [];
  const watcher = new MutationObserver((records) =>
    records.forEach((r) => r.addedNodes.forEach((n) => n.textContent?.includes("transition:none") && added.push(n.textContent))),
  );
  watcher.observe(document.head, { childList: true });
  await act(async () => api.setTheme("dark"));
  await act(async () => new Promise((resolve) => setTimeout(resolve, 20)));
  watcher.disconnect();
  expect(added).toHaveLength(1);
  expect([...document.head.querySelectorAll("style")].some((s) => s.textContent?.includes("transition:none"))).toBe(false);
});

test.each([
  ["light", false, false],
  ["dark", false, true],
  ["system", true, true],
  ["system", false, false],
  [null, true, true],
  ["junk", false, false],
])("the no-flash script matches the provider: stored %s, computer dark %s", async (stored, dark, expected) => {
  osDark = dark;
  if (stored) localStorage.setItem("theme", stored);
  new Function(themeScript())();
  expect(isDark()).toBe(expected);
  const fromScript = html.className;
  html.className = "";
  await mount();
  expect(html.className).toBe(fromScript);
});
