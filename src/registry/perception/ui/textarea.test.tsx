import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Textarea } from "./textarea";


const unescape = (text: string) => text.replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<");
const slotClasses = (html: string, slot: string) =>
  unescape(html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0].match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

test("a box draws the field look and focus ring, so the fade never touches the border", () => {
  const html = renderToStaticMarkup(<Textarea />);
  expect(html).toMatch(/^<div[^>]*data-slot="textarea-wrapper"[^>]*><textarea[^>]*data-slot="textarea"/);
  const box = slotClasses(html, "textarea-wrapper");
  for (const name of [
    "border",
    "border-input",
    "bg-transparent",
    "rounded-lg",
    "w-full",
    "min-w-0",
    "transition-[border-color,outline-color,box-shadow]",
    "outline-1",
    "-outline-offset-1",
    "outline-transparent",
    "has-[textarea:focus-visible]:outline-ring",
    "has-[textarea:focus-visible]:ring-2",
    "has-[textarea:focus-visible]:ring-ring/20",
    "has-[textarea[aria-invalid=true]]:border-destructive",
    "has-[textarea[data-invalid]]:border-destructive",
    "has-[textarea:disabled]:cursor-not-allowed",
    "has-[textarea:disabled]:opacity-50",
  ])
    expect(box, name).toContain(name);
});

test("the textarea grows with its text up to maxRows lines, then scrolls under a one-line fade", () => {
  const html = renderToStaticMarkup(<Textarea />);
  const got = slotClasses(html, "textarea");
  for (const name of [
    "field-sizing-content",
    "min-h-[3.875rem]",
    "max-h-[calc(var(--field-leading,1.5rem)*var(--max-rows)+0.75rem)]",
    "resize-none",
    "w-full",
    "bg-transparent",
    "px-2.5",
    "py-1.5",
    "placeholder:text-muted-foreground",
    "text-[length:var(--field-text,1rem)]",
    "pointer-fine:[--field-text:0.875rem]",
    "scroll-fade",
    "[--scroll-fade-size:var(--field-leading,1.5rem)]",
  ])
    expect(got, name).toContain(name);
  expect(html).toMatch(/style="--max-rows:10"/);
  expect(renderToStaticMarkup(<Textarea maxRows={4} />)).toMatch(/style="--max-rows:4"/);
});

test("fade={false} leaves the text unfaded", () => {
  expect(slotClasses(renderToStaticMarkup(<Textarea fade={false} />), "textarea")).not.toContain("scroll-fade");
});

test("a className height replaces the minimum", () => {
  const got = slotClasses(renderToStaticMarkup(<Textarea className="min-h-32" />), "textarea");
  expect(got).toContain("min-h-32");
  expect(got).not.toContain("min-h-[3.875rem]");
});

test("no site-only tokens", () => {
  const source = readFileSync("src/registry/perception/ui/textarea.tsx", "utf8");
  expect(source).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b|logo-/);
});

test("hover never hides the red border of an invalid textarea", () => {
  const box = slotClasses(renderToStaticMarkup(<Textarea aria-invalid />), "textarea-wrapper");
  expect(box).toContain("has-[textarea:enabled:not([aria-invalid=true]):not([data-invalid])]:hover:border-foreground/25");
  expect(box).not.toContain("hover:border-foreground/25");
});
