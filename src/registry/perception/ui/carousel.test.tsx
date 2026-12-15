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

// Room on every side let the next slide's edge show through the padding; the room is across the slides only.
test("the viewport leaves 4px for rings across the slides and clips flush along them, so no neighbour peeks", () => {
  const content = classes(tags(html, "carousel-content")[0]);
  expect(content).toEqual(expect.arrayContaining(["-my-1", "overflow-hidden", "py-1"]));
  expect(content).not.toContain("p-1");
  expect(content).not.toContain("px-1");
  expect(readFileSync("src/registry/perception/ui/carousel.tsx", "utf8")).toContain("-mx-1 px-1");
});

// A 6px dot is cheap to resize, and a pill that snaps between dots reads as a glitch.
test("the dot pill eases its width out of the Glide curve, instantly with reduced motion", () => {
  const source = readFileSync("src/registry/perception/ui/carousel.tsx", "utf8");
  expect(source).toContain("transition-[width,background-color] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]");
  expect(source).toMatch(/carousel-dot-indicator[\s\S]*motion-reduce:transition-none/);
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/carousel.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
