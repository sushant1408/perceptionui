import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Toggle, toggleVariants } from "./toggle";

const classes = (html: string) => (html.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

test("pressed uses the accent fill, unpressed is muted", () => {
  const got = toggleVariants().split(" ");
  expect(got).toEqual(
    expect.arrayContaining([
      "text-muted-foreground",
      "hover:text-foreground",
      "data-pressed:bg-accent",
      "data-pressed:text-accent-foreground",
    ]),
  );
  expect(got).not.toContain("data-pressed:bg-primary");
});

test("hovering a pressed toggle keeps it looking pressed", () => {
  const got = toggleVariants().split(" ");
  expect(got).toContain("not-data-pressed:hover:bg-accent/60");
  expect(got).not.toContain("hover:bg-accent/60");
});

test("sizes and touch rules", () => {
  const size = (s: string) => toggleVariants({ size: s as never }).split(" ");
  expect(size("default")).toEqual(expect.arrayContaining(["h-8", "min-w-8", "pointer-coarse:h-11", "pointer-coarse:min-w-11"]));
  expect(size("lg")).toEqual(expect.arrayContaining(["h-10", "min-w-10", "pointer-coarse:h-11"]));
  for (const s of ["xs", "sm"]) {
    expect(size(s), s).toEqual(expect.arrayContaining(["pointer-coarse:before:absolute", "pointer-coarse:before:h-11"]));
    expect(size(s), s).not.toContain("pointer-coarse:h-11");
  }
  expect(size("xs")).toEqual(expect.arrayContaining(["h-6", "min-w-6"]));
  expect(size("sm")).toEqual(expect.arrayContaining(["h-7", "min-w-7"]));
});

test("an icon-only toggle drops its side padding, so it's square at its minimum width even with a border", () => {
  expect(toggleVariants().split(" ")).toContain("has-[>svg:only-child]:px-0");
});

test("outline border", () => {
  expect(toggleVariants({ variant: "outline" }).split(" ")).toEqual(expect.arrayContaining(["border", "border-input"]));
});

test("no press scale: toggles are clicked again and again", () => {
  expect(toggleVariants()).not.toMatch(/active:scale/);
});

test("a className wins, and the element carries its slot, variant and size", () => {
  const html = renderToStaticMarkup(<Toggle aria-label="Bold" size="sm" className="rounded-full" />);
  expect(html).toContain('data-slot="toggle"');
  expect(html).toContain('data-variant="default"');
  expect(html).toContain('data-size="sm"');
  expect(classes(html)).toContain("rounded-full");
  expect(classes(html)).not.toContain("rounded-lg");
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/toggle.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
