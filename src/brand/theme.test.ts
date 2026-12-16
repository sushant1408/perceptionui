import { readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { applyChoice, resolveChoice, resolveTheme, themeScript } from "@/brand/theme";

type StubStorage = { getItem: (key: string) => string | null };
type StubRoot = {
  dataset: Record<string, string>;
  classList: { toggle: (name: string, force?: boolean) => boolean };
  setAttribute: (name: string) => void;
  removeAttribute: (name: string) => void;
};
let doc: { documentElement: StubRoot };
let classes: Set<string>;

beforeEach(() => {
  classes = new Set();
  doc = {
    documentElement: {
      dataset: {},
      classList: {
        toggle: (name, force) => {
          const on = force ?? !classes.has(name);
          if (on) classes.add(name);
          else classes.delete(name);
          return on;
        },
      },
      setAttribute: () => {},
      removeAttribute: () => {},
    },
  };
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function run(storage: StubStorage, prefersDark = false) {
  const matchMedia = (query: string) => ({ matches: query.includes("dark") ? prefersDark : false });
  new Function("document", "localStorage", "matchMedia", themeScript)(doc, storage, matchMedia);
}

test.each([
  [null, "dark"],
  ["dark", "dark"],
  ["light", "light"],
  ["system", "system"],
  ["Light", "dark"],
  ["blue", "dark"],
])("resolveChoice(%s) is %s", (stored, expected) => {
  expect(resolveChoice(stored)).toBe(expected);
});

test.each([
  ["dark", false, "dark"],
  ["light", true, "light"],
  ["system", true, "dark"],
  ["system", false, "light"],
] as const)("resolveTheme(%s, computer dark %s) is %s", (choice, prefersDark, expected) => {
  expect(resolveTheme(choice, prefersDark)).toBe(expected);
});

test.each([
  [true, "dark"],
  [false, "light"],
])("script follows the computer for stored system (computer dark %s)", (prefersDark, expected) => {
  run({ getItem: () => "system" }, prefersDark);
  expect(doc.documentElement.dataset.theme).toBe(expected);
  expect(classes.has("dark")).toBe(expected === "dark");
});

test("script applies stored light", () => {
  run({ getItem: () => "light" });
  expect(doc.documentElement.dataset.theme).toBe("light");
});

test("script keeps dark for nothing stored", () => {
  run({ getItem: () => null });
  expect(doc.documentElement.dataset.theme).toBe("dark");
});

test("script keeps dark for garbage", () => {
  run({ getItem: () => "blue" });
  expect(doc.documentElement.dataset.theme).toBe("dark");
});

test("script survives storage that throws", () => {
  expect(() =>
    run({
      getItem: () => {
        throw new Error("SecurityError");
      },
    }),
  ).not.toThrow();
  expect(doc.documentElement.dataset.theme).toBe("dark");
});

test("script is small enough to inline", () => {
  expect(themeScript.length).toBeLessThan(400);
});

test("script adds the dark class for dark", () => {
  run({ getItem: () => null });
  expect(classes.has("dark")).toBe(true);
});

test("script leaves the dark class off for light", () => {
  run({ getItem: () => "light" });
  expect(classes.has("dark")).toBe(false);
});

test("script survives throwing storage with the dark class on", () => {
  run({
    getItem: () => {
      throw new Error("SecurityError");
    },
  });
  expect(classes.has("dark")).toBe(true);
});

test("applyChoice shows the theme and remembers the choice", () => {
  const stored: Record<string, string> = {};
  vi.stubGlobal("document", doc);
  vi.stubGlobal("localStorage", { setItem: (k: string, v: string) => (stored[k] = v) });
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  vi.stubGlobal("requestAnimationFrame", () => 0);
  vi.stubGlobal("dispatchEvent", () => true);
  applyChoice("light");
  expect(classes.has("dark")).toBe(false);
  expect(doc.documentElement.dataset.theme).toBe("light");
  applyChoice("system");
  expect(classes.has("dark")).toBe(true);
  expect(stored.theme).toBe("system");
});

test("applyChoice still applies when storage throws", () => {
  vi.stubGlobal("document", doc);
  vi.stubGlobal("localStorage", {
    setItem: () => {
      throw new Error("SecurityError");
    },
  });
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal("requestAnimationFrame", () => 0);
  vi.stubGlobal("dispatchEvent", () => true);
  expect(() => applyChoice("light")).not.toThrow();
  expect(doc.documentElement.dataset.theme).toBe("light");
});

test("dark variant follows the class", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  expect(css).toContain("@custom-variant dark (&:where(.dark, .dark *));");
});

test("server-rendered html defaults to the dark class, matching data-theme", () => {
  const layout = readFileSync("src/app/layout.tsx", "utf8");
  expect(layout).toMatch(/data-theme="dark"/);
  expect(layout).toMatch(/className=\{`[^`]*\bdark\b[^`]*`\}/);
});
