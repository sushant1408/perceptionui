import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { ThemeToggle } from "@/components/brand/theme-toggle";

test("toggle names the theme it switches to, chosen by CSS without state", () => {
  const html = renderToStaticMarkup(<ThemeToggle />);
  expect(html).not.toContain("aria-label");
  expect(html).toMatch(/<span class="[^"]*sr-only[^"]*\[\[data-theme=light\]_&amp;\]:hidden[^"]*">Switch to light theme<\/span>/);
  expect(html).toMatch(/<span class="[^"]*sr-only[^"]*hidden[^"]*\[\[data-theme=light\]_&amp;\]:inline[^"]*">Switch to dark theme<\/span>/);
});
