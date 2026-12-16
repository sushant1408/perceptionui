import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { FrameworkCards } from "./framework-cards";

test("a card per framework, each linking to its guide with the framework's logo", () => {
  const html = renderToStaticMarkup(<FrameworkCards />);
  const links = [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
  expect(links).toEqual(["/docs/dark-mode/next", "/docs/dark-mode/react-router", "/docs/dark-mode/vite", "/docs/dark-mode/tanstack-start", "/docs/dark-mode/astro"]);
  for (const name of ["Next.js", "React Router", "Vite", "TanStack Start", "Astro"]) expect(html).toContain(`>${name}<`);
  expect(html.match(/data-slot="brand-logo"/g)?.length).toBe(5);
});
