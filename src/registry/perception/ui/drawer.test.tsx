import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { DrawerFooter, DrawerHeader } from "./drawer";

const source = readFileSync("src/registry/perception/ui/drawer.tsx", "utf8");

test("header and footer carry their slots and merge classes", () => {
  const header = renderToStaticMarkup(<DrawerHeader className="gap-4" />);
  expect(header).toContain('data-slot="drawer-header"');
  expect(header).toContain("gap-4");
  expect(header).not.toContain("gap-1.5");
  expect(renderToStaticMarkup(<DrawerFooter />)).toContain('data-slot="drawer-footer"');
});

test("each side rounds only its inside corners, and the bottom drawer's surface continues below the screen", () => {
  for (const name of [
    "data-[swipe-direction=down]:rounded-t-2xl",
    "data-[swipe-direction=up]:rounded-b-2xl",
    "data-[swipe-direction=right]:rounded-l-2xl",
    "data-[swipe-direction=left]:rounded-r-2xl",
    "after:top-full",
  ]) {
    expect(source, name).toContain(name);
  }
});

test("snap points and swipes move the panel", () => {
  expect(source).toContain("var(--drawer-snap-point-offset,0px)");
  expect(source).toContain("var(--drawer-swipe-movement-y,0px)");
  expect(source).toContain("var(--drawer-swipe-movement-x,0px)");
});

test("no site-only tokens", () => {
  expect(source).not.toMatch(/\b(brand|primary-hover|logo-)/);
});

test("panels move with transform, never translate, so Base UI's inline drag transform replaces it instead of adding to it", () => {
  for (const file of ["drawer", "sheet"]) {
    const ui = readFileSync(`src/registry/perception/ui/${file}.tsx`, "utf8");
    expect(ui, file).not.toContain("[translate:var(--drawer-tx)");
    expect(ui, file).toContain("[transform:translate(var(--drawer-tx),var(--drawer-ty))");
  }
});

test("the receding page docs warn that fixed elements belong outside DrawerIndent", () => {
  const docs = readFileSync("content/docs/components/drawer.mdx", "utf8");
  const section = docs.slice(docs.indexOf("### Receding page"), docs.indexOf("## Composition"));
  expect(section).toContain("`position: fixed`");
  expect(section).toContain("`sticky`");
});
