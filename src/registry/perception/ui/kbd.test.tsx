import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Kbd, KbdGroup } from "./kbd";

const classes = (html: string) => (html.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

test("a key cap in muted text", () => {
  const html = renderToStaticMarkup(<Kbd>K</Kbd>);
  expect(html.startsWith("<kbd")).toBe(true);
  expect(html).toContain('data-slot="kbd"');
  expect(classes(html)).toEqual(
    expect.arrayContaining(["h-5", "min-w-5", "rounded-[4px]", "bg-muted", "px-1", "text-xs", "text-muted-foreground"]),
  );
});

test("a group lines keys up with a small gap", () => {
  const html = renderToStaticMarkup(<KbdGroup />);
  expect(html).toContain('data-slot="kbd-group"');
  expect(classes(html)).toEqual(expect.arrayContaining(["inline-flex", "items-center", "gap-1"]));
});

test("a className wins", () => {
  expect(classes(renderToStaticMarkup(<Kbd className="h-6" />))).not.toContain("h-5");
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/kbd.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
