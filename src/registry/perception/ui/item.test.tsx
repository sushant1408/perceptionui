import { readdirSync, readFileSync } from "node:fs";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemSeparator, ItemTitle } from "./item";

const decode = (text: string) => text.replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const classesOf = (html: string, slot: string) =>
  decode(html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0].match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

const item = (props: Parameters<typeof Item>[0] = {}) =>
  renderToStaticMarkup(
    <Item {...props}>
      <ItemContent>
        <ItemTitle>Ana Lima</ItemTitle>
        <ItemDescription>Design engineer</ItemDescription>
      </ItemContent>
    </Item>,
  );

test("variants and sizes", () => {
  expect(classesOf(item(), "item")).toEqual(
    expect.arrayContaining(["group/item", "flex", "flex-wrap", "items-center", "rounded-lg", "border", "border-transparent", "gap-4", "p-4"]),
  );
  expect(classesOf(item({ variant: "outline" }), "item")).toContain("border-border");
  expect(classesOf(item({ variant: "muted" }), "item")).toContain("bg-muted/50");
  expect(classesOf(item({ size: "sm" }), "item")).toEqual(expect.arrayContaining(["gap-2.5", "px-4", "py-3"]));
  expect(classesOf(item({ size: "xs" }), "item")).toEqual(expect.arrayContaining(["gap-2", "px-3", "py-2"]));
  expect(item({ variant: "muted", size: "xs" })).toMatch(/data-variant="muted"[^>]*data-size="xs"|data-size="xs"[^>]*data-variant="muted"/);
});

test("rendered as a link, the whole row is the link with hover and the Bloom ring", () => {
  const html = item({ render: <a href="#profile" /> });
  expect(html).toMatch(/^<a[^>]*href="#profile"/);
  expect(classesOf(html, "item")).toEqual(
    expect.arrayContaining([
      "[a&]:hover:bg-accent/50",
      "outline-1",
      "-outline-offset-1",
      "outline-transparent",
      "focus-visible:outline-ring",
      "focus-visible:ring-2",
      "focus-visible:ring-ring/20",
    ]),
  );
});

test("a group is a list, of list items, with decorative separators", () => {
  const html = renderToStaticMarkup(
    <ItemGroup>
      <Item>
        <ItemContent>One</ItemContent>
      </Item>
      <ItemSeparator />
      <Item render={<a href="#two" />}>
        <ItemContent>Two</ItemContent>
      </Item>
    </ItemGroup>,
  );
  expect(html).toMatch(/^<div[^>]*role="list"/);
  expect(html).toMatch(/<div[^>]*data-slot="item"[^>]*role="listitem"|<div[^>]*role="listitem"[^>]*data-slot="item"/);
  expect(html).toMatch(/<div role="listitem"[^>]*><a[^>]*data-slot="item"/);
  expect(html).not.toMatch(/<a[^>]*role="listitem"/);
  expect(html).toMatch(/data-slot="item-separator"[^>]*aria-hidden="true"|aria-hidden="true"[^>]*data-slot="item-separator"/);
  expect(item()).not.toContain("listitem");
});

test("media image carries the neutral outline", () => {
  const html = renderToStaticMarkup(
    <ItemMedia variant="image">
      <img src="/cover.jpg" alt="" />
    </ItemMedia>,
  );
  expect(classesOf(html, "item-media")).toEqual(
    expect.arrayContaining([
      "size-10",
      "overflow-hidden",
      "rounded-md",
      "[&_img]:size-full",
      "[&_img]:object-cover",
      "[&_img]:outline-1",
      "[&_img]:-outline-offset-1",
      "[&_img]:outline-black/10",
      "dark:[&_img]:outline-white/10",
    ]),
  );
});

test("icon media is a 32px bordered tile", () => {
  const html = renderToStaticMarkup(<ItemMedia variant="icon">i</ItemMedia>);
  expect(classesOf(html, "item-media")).toEqual(expect.arrayContaining(["size-8", "rounded-md", "border", "bg-muted"]));
});

test("no example puts a button or a link inside a link item", async () => {
  const dir = "src/registry/perception/examples";
  for (const file of readdirSync(dir).filter((name) => name.startsWith("item-"))) {
    const { default: Example } = (await import(`../examples/${file}`)) as { default: ComponentType };
    const html = renderToStaticMarkup(<Example />);
    for (const match of html.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)) {
      expect(match[1], file).not.toMatch(/<button\b|<a\b/);
    }
  }
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/item.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
