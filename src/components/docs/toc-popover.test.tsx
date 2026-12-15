import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { tocTrail } from "./toc-trail";

const path = [{ name: "Components" }, { name: "Aspect Ratio" }];

test("the trail is the page's folders, the page, then the section being read", () => {
  expect(tocTrail(path, "Installation")).toEqual(["Components", "Aspect Ratio", "Installation"]);
});

test("above the first heading, the trail ends at the page", () => {
  expect(tocTrail(path, undefined)).toEqual(["Components", "Aspect Ratio"]);
});

test("a page at the top level is just the page and its section", () => {
  expect(tocTrail([{ name: "Introduction" }], "Install")).toEqual(["Introduction", "Install"]);
});

test("the docs page swaps Fumadocs' popover for the breadcrumb one", () => {
  const page = readFileSync("src/app/docs/[[...slug]]/page.tsx", "utf8");
  expect(page).toMatch(/slots=\{\{[^}]*toc:/);
  expect(page).toContain("popover: TOCPopover");
});

test("unnamed nodes, like separators, leave no gap in the trail", () => {
  expect(tocTrail([{ name: "Components" }, {}, { name: "Rating" }], undefined)).toEqual(["Components", "Rating"]);
});
