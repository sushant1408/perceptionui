import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { REPOSITORY_URL } from "@/components/site/github-stars";
import { SiteFooter } from "@/components/site/site-footer";

const html = renderToStaticMarkup(<SiteFooter />);

test("the footer links every section, popular components and the project", () => {
  for (const href of ["/components", "/utilities", "/docs", "/docs/installation", "/docs/components/dialog", REPOSITORY_URL, `${REPOSITORY_URL}/issues`])
    expect(html).toContain(`href="${href}"`);
  expect(html).toMatch(/href="[^"]*LICENSE"/);
});

test("the footer signs off with the name, hidden from screen readers, and a theme switch", () => {
  expect(html).toMatch(/<div[^>]*aria-hidden="true"[^>]*>[\s\S]*?>p<\/span>/);
  expect(html).toContain('aria-label="Theme"');
});

test("letters lift toward the pointer only when motion is welcome", () => {
  expect(html).toContain("motion-reduce:translate-y-0");
});

test("the footer takes extra controls from the page", () => {
  expect(renderToStaticMarkup(<SiteFooter>extra controls</SiteFooter>)).toContain("extra controls");
});

test("the footer's theme control is the Theme Switcher's switch, with System", () => {
  const html = renderToStaticMarkup(<SiteFooter />);
  expect(html).toContain('data-slot="theme-switcher"');
  expect(html).toContain('data-theme-option="system"');
});
