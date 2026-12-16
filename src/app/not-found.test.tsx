import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import NotFound from "@/app/not-found";

test("the 404 page says what happened and offers ways back", () => {
  const html = renderToStaticMarkup(<NotFound />);
  expect(html).toContain("404");
  expect(html).toMatch(/<h1[^>]*>[^<]*page/i);
  for (const href of ["/", "/components", "/docs"]) expect(html).toContain(`href="${href}"`);
});
