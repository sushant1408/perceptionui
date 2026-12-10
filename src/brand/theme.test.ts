import { beforeEach, expect, test } from "vitest";
import { resolveTheme, themeScript } from "@/brand/theme";

type StubStorage = { getItem: (key: string) => string | null };
let doc: { documentElement: { dataset: Record<string, string> } };

beforeEach(() => {
  doc = { documentElement: { dataset: {} } };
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
