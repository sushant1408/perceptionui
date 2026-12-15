import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { AlertDialogFooter, AlertDialogHeader, AlertDialogMedia } from "./alert-dialog";

const source = readFileSync("src/registry/perception/ui/alert-dialog.tsx", "utf8");

test("there is no close button", () => {
  expect(source).not.toContain("XIcon");
  expect(source).not.toContain("showCloseButton");
});

test("header, media and footer carry their slots and merge classes", () => {
  const header = renderToStaticMarkup(<AlertDialogHeader className="gap-4" />);
  expect(header).toContain('data-slot="alert-dialog-header"');
  expect(header).toContain("gap-4");
  expect(header).not.toContain("gap-1.5");
  expect(renderToStaticMarkup(<AlertDialogMedia />)).toContain('data-slot="alert-dialog-media"');
  expect(renderToStaticMarkup(<AlertDialogFooter />)).toContain('data-slot="alert-dialog-footer"');
});

test("small centres the header and splits the footer into two equal columns", () => {
  expect(source).toContain("group-data-[size=sm]/alert-dialog:items-center");
  expect(source).toContain("group-data-[size=sm]/alert-dialog:text-center");
  expect(source).toContain("group-data-[size=sm]/alert-dialog:grid-cols-2");
});

test("media is a muted 40px tile", () => {
  const media = renderToStaticMarkup(<AlertDialogMedia />).replaceAll("&amp;", "&");
  for (const name of ["size-10", "rounded-md", "bg-muted", "[&_svg]:size-5"]) expect(media).toContain(name);
});

test("no site-only tokens", () => {
  expect(source).not.toMatch(/\b(brand|primary-hover|logo-)/);
});
