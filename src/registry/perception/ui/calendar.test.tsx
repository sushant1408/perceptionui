import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { contrastOver, contrastRatio } from "@/brand/contrast";
import { themeColors } from "@/brand/theme-colors";
import { Calendar } from "./calendar";

const june = new Date(2026, 5, 1);
/** The data-today attribute itself, not the class names that style it. */
const todayAttribute = /\sdata-today(="[^"]*")?[\s>]/;
const unescape = (text: string) => text.replaceAll("&amp;", "&").replaceAll("&gt;", ">").replaceAll("&lt;", "<");
const classes = (tag: string) => unescape(tag.match(/class="([^"]*)"/)?.[1] ?? "").split(" ").filter(Boolean);
/** The cell and its button for a June 2026 day. */
const day = (html: string, date: number) => {
  const iso = `2026-06-${String(date).padStart(2, "0")}`;
  const cell = html.match(new RegExp(`<td[^>]*data-day="${iso}"[^>]*>`))?.[0] ?? "";
  const after = html.slice(html.indexOf(cell) + cell.length);
  return { cell, button: after.match(/<button[^>]*>/)?.[0] ?? "" };
};

test("days are 32px, 44px on touch", () => {
  const html = renderToStaticMarkup(<Calendar mode="single" defaultMonth={june} />);
  const root = html.match(/<div[^>]*data-slot="calendar"[^>]*>/)?.[0] ?? "";
  expect(classes(root)).toEqual(expect.arrayContaining(["[--cell-size:2rem]", "pointer-coarse:[--cell-size:2.75rem]"]));
  expect(classes(day(html, 15).button)).toContain("size-full");
});

test("days shrink, square, to fit a narrow space instead of overflowing it", () => {
  const html = renderToStaticMarkup(<Calendar mode="single" defaultMonth={june} showWeekNumber />);
  // Each row is a grid of columns from 0 up to --cell-size: full size when there's room, never wider.
  const rows = html.match(/<tr[^>]*>/g) ?? [];
  expect(rows.length).toBeGreaterThan(5);
  for (const row of rows) expect(classes(row)).toEqual(expect.arrayContaining(["grid", "grid-flow-col", "auto-cols-[minmax(0,var(--cell-size))]"]));
  // Table parts would size the rows as table cells, shrinking them even with room to spare.
  expect(classes(html.match(/<table[^>]*>/)?.[0] ?? "")).toEqual(expect.arrayContaining(["block", "[&>thead]:block"]));
  expect(classes(html.match(/<tbody[^>]*>/)?.[0] ?? "")).toContain("block");
  expect(classes(day(html, 15).cell)).toEqual(expect.arrayContaining(["min-w-0", "aspect-square"]));
  expect(classes(day(html, 15).button)).toContain("size-full");
});
test("a single selected day is Acid", () => {
  const html = renderToStaticMarkup(<Calendar mode="single" defaultMonth={june} selected={new Date(2026, 5, 12)} />);
  const { button } = day(html, 12);
  expect(button).toContain('data-selected-single="true"');
  expect(classes(button)).toEqual(
    expect.arrayContaining(["data-[selected-single=true]:bg-primary", "data-[selected-single=true]:text-primary-foreground"]),
  );
});

test("a range has Acid ends and a tinted middle joined across its row", () => {
  const html = renderToStaticMarkup(
    <Calendar mode="range" defaultMonth={june} selected={{ from: new Date(2026, 5, 9), to: new Date(2026, 5, 20) }} />,
  );
  expect(day(html, 9).button).toContain('data-range-start="true"');
  expect(day(html, 20).button).toContain('data-range-end="true"');
  expect(day(html, 15).button).toContain('data-range-middle="true"');
  expect(classes(day(html, 15).cell)).toContain("bg-primary/15");
  expect(classes(day(html, 9).cell)).toEqual(expect.arrayContaining(["bg-primary/15", "rounded-l-md"]));
  expect(classes(day(html, 20).cell)).toEqual(expect.arrayContaining(["bg-primary/15", "rounded-r-md"]));
  expect(classes(day(html, 15).button)).toContain("data-[range-middle=true]:text-foreground");
});

test("a range's ends are square where they meet the middle; a one-day range stays round", () => {
  const html = renderToStaticMarkup(
    <Calendar mode="range" defaultMonth={june} selected={{ from: new Date(2026, 5, 9), to: new Date(2026, 5, 20) }} />,
  );
  expect(classes(day(html, 9).button)).toContain("data-[range-start=true]:not-data-[range-end=true]:rounded-r-none");
  expect(classes(day(html, 20).button)).toContain("data-[range-end=true]:not-data-[range-start=true]:rounded-l-none");
  // One day is both the start and the end: neither rule applies, so all four corners stay round.
  const single = renderToStaticMarkup(
    <Calendar mode="range" defaultMonth={june} selected={{ from: new Date(2026, 5, 15), to: new Date(2026, 5, 15) }} />,
  );
  const button = day(single, 15).button;
  expect(button).toContain('data-range-start="true"');
  expect(button).toContain('data-range-end="true"');
});

test("the selected day's text and the range middle's text reach 4.5:1 in both themes", () => {
  for (const theme of ["dark", "light"] as const) {
    const c = themeColors(theme);
    expect(contrastRatio(c["primary-foreground"], c.primary), `${theme} selected`).toBeGreaterThanOrEqual(4.5);
    for (const ground of ["background", "card", "popover"] as const) {
      expect(contrastOver(c.foreground, c.primary, 0.15, c[ground]), `${theme} ${ground} middle`).toBeGreaterThanOrEqual(4.5);
    }
  }
});

test("outside days are muted, disabled days dimmed", () => {
  const html = renderToStaticMarkup(
    <Calendar mode="single" defaultMonth={june} disabled={[new Date(2026, 5, 3)]} />,
  );
  expect(classes(day(html, 3).cell)).toContain("opacity-50");
  const outside = html.match(/<td[^>]*data-outside="true"[^>]*>/)?.[0] ?? "";
  expect(classes(outside)).toContain("text-muted-foreground");
});

test("nav buttons are labelled icon buttons with Lucide chevrons, 44px on touch", () => {
  const html = renderToStaticMarkup(<Calendar mode="single" defaultMonth={june} />);
  const previous = html.match(/<button[^>]*aria-label="Go to the Previous Month"[^>]*>/)?.[0] ?? "";
  expect(previous).not.toBe("");
  expect(classes(previous)).toContain("size-(--cell-size)");
  expect(html).toContain("lucide-chevron-left");
  expect(html).toContain("lucide-chevron-right");
});

test("months stack on phones and sit side by side from sm", () => {
  const html = renderToStaticMarkup(<Calendar mode="range" numberOfMonths={2} defaultMonth={june} />);
  const months = html.match(/<div[^>]*class="[^"]*"[^>]*>/g)?.find((tag) => classes(tag).includes("sm:flex-row")) ?? "";
  expect(classes(months)).toEqual(expect.arrayContaining(["flex-col", "sm:flex-row"]));
});

test("the server marks no day as today, even in the month that holds it", () => {
  const now = new Date();
  const html = renderToStaticMarkup(<Calendar mode="single" defaultMonth={new Date(now.getFullYear(), now.getMonth(), 1)} />);
  expect(html).not.toMatch(todayAttribute);
  expect(html).not.toContain("Today,");
});

test("a pinned today is marked from the start", () => {
  const html = renderToStaticMarkup(<Calendar mode="single" defaultMonth={june} today={new Date(2026, 5, 12)} />);
  expect(day(html, 12).button).toMatch(todayAttribute);
  expect(day(html, 15).button).not.toMatch(todayAttribute);
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/calendar.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});

test("a pinned month renders on the server without reading the clock", () => {
  // Next.js won't prerender a page whose server render asks for the current time.
  const RealDate = Date;
  class NoClock extends RealDate {
    constructor(...args: ConstructorParameters<typeof Date> | []) {
      if (args.length === 0) throw new Error("Calendar read the clock on the server");
      super(...(args as ConstructorParameters<typeof Date>));
    }
    static now(): number {
      throw new Error("Calendar read the clock on the server");
    }
  }
  const month = new RealDate(2026, 5, 1);
  globalThis.Date = NoClock as DateConstructor;
  try {
    expect(() => renderToStaticMarkup(<Calendar mode="single" defaultMonth={month} />)).not.toThrow();
  } finally {
    globalThis.Date = RealDate;
  }
});

test("the month buttons' bar spans the caption but lets clicks through, so the month and year dropdowns under it work", () => {
  const html = renderToStaticMarkup(<Calendar mode="single" captionLayout="dropdown" defaultMonth={june} />);
  const nav = classes(html.match(/<nav[^>]*>/)?.[0] ?? "");
  expect(nav).toEqual(expect.arrayContaining(["absolute", "inset-x-0", "pointer-events-none"]));
  const buttons = html.match(/<button[^>]*aria-label="Go to the (Previous|Next) Month"[^>]*>/g) ?? [];
  expect(buttons).toHaveLength(2);
  for (const button of buttons) expect(classes(button)).toContain("pointer-events-auto");
});

test("the month and year lists drop below their dropdowns like a menu, not stacked up from them to line up the chosen item", () => {
  // Base UI only lines the chosen item up with the trigger in a real browser, so the setting is checked here.
  const source = readFileSync("src/registry/perception/ui/calendar.tsx", "utf8");
  const dropdown = source.slice(source.indexOf("function CalendarDropdown"));
  expect(dropdown.slice(0, dropdown.indexOf("\n}\n"))).toMatch(/<SelectContent[^>]*alignItemWithTrigger=\{false\}/);
});
