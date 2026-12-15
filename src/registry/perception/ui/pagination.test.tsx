import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "./pagination";

const tag = (html: string, slot: string) => html.match(new RegExp(`<[a-z]+[^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? "";
const classes = (html: string, slot: string) => tag(html, slot).match(/class="([^"]*)"/)?.[1].split(" ") ?? [];

const full = renderToStaticMarkup(
  <Pagination>
    <PaginationContent>
      <PaginationItem>
        <PaginationPrevious href="#" />
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="#">1</PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="#" isActive>
          2
        </PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationEllipsis />
      </PaginationItem>
      <PaginationItem>
        <PaginationNext href="#" />
      </PaginationItem>
    </PaginationContent>
  </Pagination>,
);

test("it is a labelled nav around a list", () => {
  expect(full).toMatch(/^<nav[^>]*aria-label="pagination"/);
  expect(tag(full, "pagination-content")).toMatch(/^<ul/);
  expect(tag(full, "pagination-item")).toMatch(/^<li/);
});

test("the current page says so", () => {
  const links = [...full.matchAll(/<a[^>]*data-slot="pagination-link"[^>]*>/g)].map((m) => m[0]);
  const current = links.filter((link) => link.includes('aria-current="page"'));
  expect(current).toHaveLength(1);
  expect(current[0]).toContain("border-input");
  expect(links.find((link) => !link.includes("aria-current") && !link.includes("aria-label"))).not.toContain("border-input");
});

test("links are 44px on touch", () => {
  for (const name of ["pointer-coarse:min-h-11", "pointer-coarse:min-w-11"]) expect(classes(full, "pagination-link")).toContain(name);
});

test("Previous and Next name where they go", () => {
  expect(full).toMatch(/<a[^>]*aria-label="Go to previous page"[^>]*>.*?Previous<\/span><\/a>/);
  expect(full).toMatch(/<a[^>]*aria-label="Go to next page"[^>]*>.*?Next<\/span>/);
  expect(renderToStaticMarkup(<PaginationNext href="#" text="Older" />)).toContain(">Older</span>");
});

test("the ellipsis is announced as more pages", () => {
  const ellipsis = full.match(/<span[^>]*data-slot="pagination-ellipsis"[^>]*>.*?<\/span><\/span>/)?.[0] ?? "";
  expect(ellipsis).toMatch(/<svg[^>]*aria-hidden="true"/);
  expect(ellipsis).toContain('<span class="sr-only">More pages</span>');
});

test("the row wraps rather than overflowing, and a wrapped line stays centered", () => {
  expect(classes(full, "pagination-content")).toEqual(expect.arrayContaining(["flex-wrap", "justify-center"]));
});

test("render swaps the anchor", () => {
  const html = renderToStaticMarkup(
    <PaginationLink render={<button type="button" />} isActive>
      3
    </PaginationLink>,
  );
  expect(html).toMatch(/^<button[^>]*type="button"/);
  expect(html).toContain('aria-current="page"');
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/pagination.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
