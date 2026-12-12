import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<");
const classOf = (html: string, slot: string) =>
  decode(html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0].match(/class="([^"]*)"/)?.[1] ?? "").split(" ");
const items = (html: string) =>
  [...html.matchAll(/<button[^>]*>/g)].map((m) => ({
    size: m[0].match(/data-size="([^"]*)"/)?.[1],
    variant: m[0].match(/data-variant="([^"]*)"/)?.[1],
  }));

test("items take the group's variant and size", () => {
  const html = renderToStaticMarkup(
    <ToggleGroup variant="outline" size="sm" aria-label="Text style">
      <ToggleGroupItem value="bold" aria-label="Bold" />
      <ToggleGroupItem value="italic" aria-label="Italic" />
    </ToggleGroup>,
  );
  expect(items(html)).toEqual([
    { size: "sm", variant: "outline" },
    { size: "sm", variant: "outline" },
  ]);
});

test("an item's own size wins", () => {
  const html = renderToStaticMarkup(
    <ToggleGroup size="sm" aria-label="Text style">
      <ToggleGroupItem value="bold" size="lg" aria-label="Bold" />
      <ToggleGroupItem value="italic" aria-label="Italic" />
    </ToggleGroup>,
  );
  expect(items(html).map((item) => item.size)).toEqual(["lg", "sm"]);
});

test("spacing 2 separates by default, spacing 0 joins", () => {
  const spaced = renderToStaticMarkup(<ToggleGroup aria-label="x" />);
  expect(spaced).toContain('data-spacing="2"');
  expect(classOf(spaced, "toggle-group")).toContain("gap-2");

  const joined = classOf(renderToStaticMarkup(<ToggleGroup spacing={0} aria-label="x" />), "toggle-group");
  expect(joined).not.toContain("gap-2");
  expect(joined).toEqual(
    expect.arrayContaining([
      "[&>*:not(:first-child)]:rounded-l-none",
      "[&>*:not(:last-child)]:rounded-r-none",
      "[&>*:not(:first-child)]:-ml-px",
      "[&>*:focus-visible]:z-10",
    ]),
  );
  expect(classOf(renderToStaticMarkup(<ToggleGroup spacing={1} aria-label="x" />), "toggle-group")).toContain("gap-1");
});

test("vertical joins top to bottom", () => {
  const got = classOf(
    renderToStaticMarkup(<ToggleGroup spacing={0} orientation="vertical" aria-label="x" />),
    "toggle-group",
  );
  expect(got).toEqual(
    expect.arrayContaining([
      "flex-col",
      "[&>*:not(:first-child)]:rounded-t-none",
      "[&>*:not(:last-child)]:rounded-b-none",
      "[&>*:not(:first-child)]:-mt-px",
    ]),
  );
  expect(got).not.toContain("[&>*:not(:first-child)]:-ml-px");
});

test("joined items are 44px on touch, with no extra hit area to overlap a neighbor", () => {
  const got = classOf(renderToStaticMarkup(<ToggleGroup spacing={0} aria-label="x" />), "toggle-group");
  expect(got).toEqual(
    expect.arrayContaining([
      "pointer-coarse:[&>[data-size=xs]]:h-11",
      "pointer-coarse:[&>[data-size=sm]]:h-11",
      "pointer-coarse:[&>*]:before:hidden",
    ]),
  );
});

test("spaced small items grow on touch too, so a hit area never covers the item beside it", () => {
  for (const spacing of [1, 2] as const) {
    const got = classOf(renderToStaticMarkup(<ToggleGroup spacing={spacing} aria-label="x" />), "toggle-group");
    expect(got, `spacing ${spacing}`).toEqual(
      expect.arrayContaining([
        "pointer-coarse:[&>[data-size=xs]]:h-11",
        "pointer-coarse:[&>[data-size=sm]]:min-w-11",
        "pointer-coarse:[&>*]:before:hidden",
      ]),
    );
  }
});

test("a className wins and no site-only tokens", () => {
  expect(classOf(renderToStaticMarkup(<ToggleGroup aria-label="x" className="gap-6" />), "toggle-group")).toContain(
    "gap-6",
  );
  expect(classOf(renderToStaticMarkup(<ToggleGroup aria-label="x" className="gap-6" />), "toggle-group")).not.toContain(
    "gap-2",
  );
  expect(readFileSync("src/registry/perception/ui/toggle-group.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b/);
});
