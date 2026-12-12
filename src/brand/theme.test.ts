import { readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { applyTheme, resolveTheme, themeScript } from "@/brand/theme";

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

function run(storage: StubStorage) {
  new Function("document", "localStorage", themeScript)(doc, storage);
}

test.each([
  [null, "dark"],
  ["dark", "dark"],
  ["light", "light"],
  ["Light", "dark"],
  ["blue", "dark"],
])("resolveTheme(%s) is %s", (stored, expected) => {
  expect(resolveTheme(stored)).toBe(expected);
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
  expect(themeScript.length).toBeLessThan(300);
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

test("applyTheme switches the class with the attribute", () => {
  vi.stubGlobal("document", doc);
  vi.stubGlobal("localStorage", { setItem: () => {} });
  vi.stubGlobal("requestAnimationFrame", () => 0);
  applyTheme("light");
  expect(classes.has("dark")).toBe(false);
  expect(doc.documentElement.dataset.theme).toBe("light");
  applyTheme("dark");
  expect(classes.has("dark")).toBe(true);
  expect(doc.documentElement.dataset.theme).toBe("dark");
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
