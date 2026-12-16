import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { ThemeSwitcher } from "./theme-switcher";

const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<");
const tag = (html: string, attr: string) => decode(html.match(new RegExp(`<[^>]*${attr}[^>]*>`))?.[0] ?? "");
const noop = () => {};

test("before the theme is known, switch presses nothing and the CSS shows Light or Dark as pressed", () => {
  const html = renderToStaticMarkup(<ThemeSwitcher value={undefined} onValueChange={noop} />);
  expect(html).not.toContain('aria-pressed="true"');
  expect(html).not.toMatch(/ data-pressed(=|\s|>)/);
  expect(tag(html, 'data-theme-option="light"')).toContain("not-dark:text-foreground");
  expect(tag(html, 'data-theme-option="dark"')).toContain("dark:text-foreground");
  expect(tag(html, 'data-slot="theme-switcher-thumb"')).toContain("data-unknown");
});

test.each(["cycle", "menu"] as const)("before the theme is known, %s shows Sun or Moon by CSS", (variant) => {
  const html = renderToStaticMarkup(<ThemeSwitcher variant={variant} value={undefined} onValueChange={noop} />);
  expect(tag(html, 'data-theme-icon="light"')).toContain("dark:opacity-0");
  expect(tag(html, 'data-theme-icon="dark"')).toContain("not-dark:opacity-0");
  expect(tag(html, 'data-theme-icon="system"')).toContain("opacity-0");
});
