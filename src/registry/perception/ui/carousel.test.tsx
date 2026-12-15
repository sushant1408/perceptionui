import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "./carousel";

const tags = (html: string, name: string) => html.match(new RegExp(`<[^>]*data-slot="${name}"[^>]*>`, "g")) ?? [];
const classes = (tag: string | undefined) => (tag?.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

const html = renderToStaticMarkup(
  <Carousel aria-label="Featured work">
    <CarouselContent>
      <CarouselItem>One</CarouselItem>
      <CarouselItem>Two</CarouselItem>
    </CarouselContent>
    <CarouselPrevious />
    <CarouselNext />
  </Carousel>,
);

test("a carousel is a labelled region of slide groups", () => {
  const [root] = tags(html, "carousel");
  expect(root).toContain('role="region"');
  expect(root).toContain('aria-roledescription="carousel"');
  expect(root).toContain('aria-label="Featured work"');
  const items = tags(html, "carousel-item");
  expect(items).toHaveLength(2);
  for (const item of items) {
    expect(item).toContain('role="group"');
    expect(item).toContain('aria-roledescription="slide"');
  }
});

test("previous and next are labelled Lucide icon Buttons", () => {
  expect(tags(html, "carousel-previous")[0]).toContain('aria-label="Previous slide"');
  expect(tags(html, "carousel-next")[0]).toContain('aria-label="Next slide"');
  expect(html).toContain("lucide-chevron-left");
  expect(html).toContain("lucide-chevron-right");
});

test("the viewport leaves 4px for rings", () => {
  expect(classes(tags(html, "carousel-content")[0])).toEqual(expect.arrayContaining(["-m-1", "overflow-hidden", "p-1"]));
});

test("motion stays on transform and opacity: the dots never animate their width", () => {
  expect(readFileSync("src/registry/perception/ui/carousel.tsx", "utf8")).not.toMatch(/transition-\[[^\]]*\bwidth\b/);
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/carousel.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
