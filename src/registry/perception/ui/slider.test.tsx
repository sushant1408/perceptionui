import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Slider, SliderValue } from "./slider";

const classOf = (html: string, slot: string) =>
  (html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0].match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

test("track, range and thumb sizes", () => {
  const html = renderToStaticMarkup(<Slider defaultValue={50} thumbLabels={["Volume"]} />);
  expect(classOf(html, "slider-track")).toEqual(expect.arrayContaining(["h-1", "rounded-full", "bg-input"]));
  expect(classOf(html, "slider-range")).toContain("bg-primary");
  expect(classOf(html, "slider-thumb")).toEqual(
    expect.arrayContaining(["size-4", "rounded-full", "border", "border-primary", "bg-background"]),
  );
});

test("44px tall control on touch, and the page still scrolls over it", () => {
  const control = classOf(renderToStaticMarkup(<Slider defaultValue={50} />), "slider-control");
  expect(control).toEqual(expect.arrayContaining(["h-5", "pointer-coarse:h-11", "touch-pan-y"]));
});

test("a range renders labelled thumbs", () => {
  const html = renderToStaticMarkup(
    <Slider defaultValue={[25, 50]} thumbLabels={["Minimum price", "Maximum price"]} />,
  );
  expect(html.match(/data-slot="slider-thumb"/g)).toHaveLength(2);
  expect(html).toContain('aria-label="Minimum price"');
  expect(html).toContain('aria-label="Maximum price"');
});

test("SliderValue joins a range with a hyphen", () => {
  const html = renderToStaticMarkup(
    <Slider defaultValue={[25, 50]}>
      <SliderValue />
    </Slider>,
  );
  expect(html).toContain(">25 - 50<");
  expect(html).not.toMatch(/\u2013/);
});

test("the 44px thumb hit area is for touch only, so close range thumbs don't steal each other's drag", () => {
  const thumb = classOf(renderToStaticMarkup(<Slider defaultValue={50} />), "slider-thumb");
  expect(thumb).toContain("pointer-coarse:before:size-11");
  expect(thumb).not.toContain("before:size-11");
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/slider.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
