import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { ScrollArea, ScrollBar } from "./scroll-area";

const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<");
const tag = (html: string, name: string) => html.match(new RegExp(`<[^>]*data-slot="${name}"[^>]*>`))?.[0] ?? "";
const slot = (html: string, name: string) => decode(tag(html, name).match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

test("the viewport has the Bloom ring, drawn inside since the viewport fills its clipped box, and rounds with its container", () => {
  const html = renderToStaticMarkup(<ScrollArea className="h-72 rounded-lg border">Tags</ScrollArea>);
  expect(slot(html, "scroll-area")).toEqual(expect.arrayContaining(["relative", "overflow-hidden", "h-72", "rounded-lg", "border"]));
  const viewport = slot(html, "scroll-area-viewport");
  for (const name of ["size-full", "rounded-[inherit]", "outline-1", "-outline-offset-1", "outline-transparent", "focus-visible:outline-ring", "focus-visible:ring-2", "focus-visible:ring-ring/20", "focus-visible:ring-inset", "transition-[outline-color,box-shadow]"]) {
    expect(viewport, name).toContain(name);
  }
});

test("a label names the scrolling region", () => {
  const labelled = renderToStaticMarkup(<ScrollArea aria-label="Tags">Tags</ScrollArea>);
  expect(tag(labelled, "scroll-area-viewport")).toContain('aria-label="Tags"');
  expect(tag(labelled, "scroll-area-viewport")).toContain('role="region"');
  expect(tag(labelled, "scroll-area")).not.toContain("aria-label");
  const byId = renderToStaticMarkup(<ScrollArea aria-labelledby="tags-heading">Tags</ScrollArea>);
  expect(tag(byId, "scroll-area-viewport")).toContain('aria-labelledby="tags-heading"');
  expect(tag(byId, "scroll-area-viewport")).toContain('role="region"');
  const unlabelled = renderToStaticMarkup(<ScrollArea>Tags</ScrollArea>);
  expect(tag(unlabelled, "scroll-area-viewport")).not.toContain("role=");
});

test("the thumb is always visible and the bar never takes a tap", () => {
  for (const orientation of ["vertical", "horizontal"] as const) {
    const html = renderToStaticMarkup(
      <ScrollArea>
        Tags
        <ScrollBar orientation={orientation} keepMounted />
      </ScrollArea>,
    );
    const bars = [...html.matchAll(/<[^>]*data-slot="scroll-area-scrollbar"[^>]*>/g)].map((m) => decode(m[0]));
    expect(bars.length).toBeGreaterThan(0);
    for (const bar of bars) {
      expect(bar).toContain("touch-none");
      expect(bar).toContain("select-none");
      expect(bar).not.toMatch(/opacity-0/);
    }
    const thumb = slot(html, "scroll-area-thumb");
    expect(thumb).toEqual(expect.arrayContaining(["rounded-full", "bg-border"]));
  }
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/scroll-area.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
