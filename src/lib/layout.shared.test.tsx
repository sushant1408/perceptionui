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

test("the theme toggle sits in the nav row beside the sidebar button, not among the links", () => {
  expect(baseOptions().links ?? []).toHaveLength(0);
  const html = renderToStaticMarkup(<>{baseOptions().nav?.children}</>);
  expect(html).toContain("Switch to light theme");
  // Sized like Fumadocs' icon-sm ghost buttons it sits next to.
  expect(html).toMatch(/<button[^>]*class="[^"]*rounded-md[^"]*p-1\.5[^"]*\[&amp;_svg\]:size-4\.5/);
  // Focuses like the Fumadocs buttons beside it: an inner ring, not the site's offset outline.
  expect(html).toMatch(/focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-fd-ring/);
  // Right-aligned in the mobile header, where nav children fill a flex-1 slot.
  expect(html).toMatch(/^<div class="flex justify-end">/);
});
