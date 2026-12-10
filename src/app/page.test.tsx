import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import Home from "@/app/page";

test("home page has no placeholder links", () => {
  expect(renderToStaticMarkup(<Home />)).not.toContain('href="#"');
});

test("homepage header links to the docs", () => {
  expect(renderToStaticMarkup(<Home />)).toContain('href="/docs"');
});
