import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Switch } from "./switch";

const classOf = (html: string, slot: string) =>
  (html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0].match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

test("default and sm sizes", () => {
  const regular = renderToStaticMarkup(<Switch />);
  expect(regular).toContain('data-size="default"');
  expect(classOf(regular, "switch")).toEqual(expect.arrayContaining(["h-5", "w-9", "p-0.5", "rounded-full", "bg-input", "data-checked:bg-primary"]));
  expect(classOf(regular, "switch-thumb")).toEqual(expect.arrayContaining(["size-4", "data-checked:translate-x-4", "rounded-full", "bg-background"]));
  const small = renderToStaticMarkup(<Switch size="sm" />);
  expect(small).toContain('data-size="sm"');
  expect(classOf(small, "switch")).toEqual(expect.arrayContaining(["h-4", "w-7"]));
  expect(classOf(small, "switch-thumb")).toEqual(expect.arrayContaining(["size-3", "data-checked:translate-x-3"]));
});

test("the thumb doesn't slide with reduced motion", () => {
  expect(classOf(renderToStaticMarkup(<Switch />), "switch-thumb")).toContain("motion-reduce:transition-none");
});

test("44px hit area on touch", () => {
  expect(classOf(renderToStaticMarkup(<Switch />), "switch")).toEqual(
    expect.arrayContaining(["pointer-coarse:before:absolute", "pointer-coarse:before:h-11", "pointer-coarse:before:w-11"]),
  );
});

test("invalid ring and focus outline", () => {
  expect(classOf(renderToStaticMarkup(<Switch />), "switch")).toEqual(
    expect.arrayContaining(["data-invalid:ring-1", "data-invalid:ring-destructive", "focus-visible:outline-2", "focus-visible:outline-ring"]),
  );
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/switch.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
