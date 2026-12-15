import { readFileSync } from "node:fs";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "./table";

const decode = (text: string) => text.replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const classesOf = (html: string, slot: string) =>
  decode(html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0].match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

const table = renderToStaticMarkup(
  <Table>
    <TableCaption>Recent invoices</TableCaption>
    <TableHeader>
      <TableRow>
        <TableHead>Invoice</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow>
        <TableCell>INV001</TableCell>
      </TableRow>
    </TableBody>
    <TableFooter>
      <TableRow>
        <TableCell>Total</TableCell>
      </TableRow>
    </TableFooter>
  </Table>,
);

const example = async (name: string) => {
  const { default: Example } = (await import(`../examples/${name}.tsx`)) as { default: ComponentType };
  return decode(renderToStaticMarkup(<Example />));
};

test("the table scrolls inside its wrapper", () => {
  expect(table).toMatch(/^<div[^>]*data-slot="table-container"/);
  expect(classesOf(table, "table-container")).toEqual(expect.arrayContaining(["relative", "w-full", "overflow-x-auto"]));
  expect(classesOf(table, "table")).toEqual(expect.arrayContaining(["w-full", "caption-bottom", "text-sm"]));
});

test("rows highlight on hover and when their menu is open", () => {
  expect(classesOf(table, "table-row")).toEqual(
    expect.arrayContaining(["border-b", "hover:bg-muted/50", "has-aria-expanded:bg-muted/50", "data-[state=selected]:bg-muted"]),
  );
});

test("the footer sits on a muted band", () => {
  expect(classesOf(table, "table-footer")).toEqual(expect.arrayContaining(["border-t", "bg-muted/50", "font-medium"]));
});

test("headings and cells don't wrap, and headings align to the start", () => {
  expect(classesOf(table, "table-head")).toEqual(expect.arrayContaining(["h-10", "px-2", "text-start", "font-medium", "whitespace-nowrap", "text-foreground"]));
  expect(classesOf(table, "table-cell")).toEqual(expect.arrayContaining(["p-2", "align-middle", "whitespace-nowrap"]));
});

test("amounts are right-aligned tabular figures", async () => {
  const html = await example("table-demo");
  const amountCells = [...html.matchAll(/<td[^>]*class="([^"]*)"[^>]*>\$[\d,]+\.\d{2}<\/td>/g)];
  expect(amountCells.length).toBeGreaterThanOrEqual(8);
  for (const [, classes] of amountCells) expect(classes.split(" ")).toEqual(expect.arrayContaining(["text-end", "tabular-nums"]));
  expect(html).toMatch(/<th[^>]*class="[^"]*text-end[^"]*"[^>]*>Amount<\/th>/);
});

test("the row menu trigger is labelled", async () => {
  const html = await example("table-actions");
  const triggers = [...html.matchAll(/<button[^>]*data-slot="dropdown-menu-trigger"[^>]*>/g)].map((m) => m[0]);
  expect(triggers.length).toBeGreaterThan(0);
  for (const trigger of triggers) expect(trigger).toMatch(/aria-label="Open menu for [^"]+"/);
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/table.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
