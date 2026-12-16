import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { baseOptions } from "@/lib/layout.shared";

test("docs layout hides Fumadocs' theme switch", () => {
  expect(baseOptions().themeSwitch?.enabled).toBe(false);
});

test("docs nav shows the PerceptionUI logo and links home", () => {
  const title = baseOptions().nav?.title;
  const html = renderToStaticMarkup(<>{typeof title === "function" ? null : title}</>);
  expect(html).toContain("perceptionui");
  expect(html).toContain("<svg");
  expect(baseOptions().nav?.url ?? "/").toBe("/");
});

test("the docs header has the cycling Theme Switcher in the nav row, not among the links", () => {
  expect(baseOptions().links ?? []).toHaveLength(0);
  const html = renderToStaticMarkup(<>{baseOptions().nav?.children}</>);
  expect(html).toContain('data-slot="theme-switcher-trigger"');
  expect(html).toContain('data-variant="cycle"');
  // Right-aligned in the mobile header, where nav children fill a flex-1 slot.
  expect(html).toMatch(/^<div class="flex justify-end">/);
});
