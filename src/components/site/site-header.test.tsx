import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { SiteHeader } from "@/components/site/site-header";

test("the header stays in view as the page scrolls", () => {
  const html = renderToStaticMarkup(<SiteHeader />);
  const header = html.match(/<header[^>]*class="([^"]*)"/)![1].split(" ");
  expect(header).toEqual(expect.arrayContaining(["sticky", "top-0"]));
  // Content scrolls under it, so it needs its own surface.
  expect(header.some((name) => name.startsWith("bg-"))).toBe(true);
});

test("the header has the Theme Switcher as a menu", () => {
  const html = renderToStaticMarkup(<SiteHeader />);
  expect(html).toContain('data-slot="theme-switcher-trigger"');
  expect(html).toContain('data-variant="menu"');
});
