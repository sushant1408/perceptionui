import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { SheetFooter, SheetHeader } from "./sheet";

const source = readFileSync("src/registry/perception/ui/sheet.tsx", "utf8");

test("header and footer carry their slots and merge classes", () => {
  const header = renderToStaticMarkup(<SheetHeader className="gap-4" />);
  expect(header).toContain('data-slot="sheet-header"');
  expect(header).toContain("gap-4");
  expect(header).not.toContain("gap-1.5");
  const footer = renderToStaticMarkup(<SheetFooter />);
  expect(footer).toContain('data-slot="sheet-footer"');
  expect(footer).toContain("mt-auto");
});

test("no site-only tokens", () => {
  expect(source).not.toMatch(/\b(brand|primary-hover|logo-)/);
});
