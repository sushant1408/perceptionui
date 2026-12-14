import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { popupSurfaceClasses } from "../../popup-look";

const source = readFileSync("src/registry/perception/ui/popover.tsx", "utf8");

test("content has the popup surface, padded for content", () => {
  for (const name of [...popupSurfaceClasses, "p-4", "w-72"]) expect(source, name).toContain(name);
});

test("no arrow: the arrow is the tooltip's signal", () => {
  expect(source).not.toMatch(/Arrow/);
});

test("a className width wins: className is merged last", () => {
  const content = source.slice(source.indexOf("function PopoverContent"), source.indexOf("function PopoverHeader"));
  const merged = 'typeof className === "function" ? className(state) : className,\n            )';
  expect(content.indexOf("w-72")).toBeGreaterThan(-1);
  expect(content.indexOf(merged)).toBeGreaterThan(content.indexOf("w-72"));
});

test("no site-only tokens", () => {
  expect(source).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});

test("the header stacks title over description", async () => {
  const { PopoverHeader } = await import("./popover");
  const html = renderToStaticMarkup(<PopoverHeader>x</PopoverHeader>);
  expect(html).toContain('data-slot="popover-header"');
  expect(html).toMatch(/flex flex-col gap-1/);
});
