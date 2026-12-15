import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { contrastOver, contrastRatio } from "@/brand/contrast";
import { themeColors } from "@/brand/theme-colors";
import { Rating } from "./rating";

const fills = (html: string) =>
  [...html.matchAll(/data-slot="rating-fill"[^>]*style="clip-path:inset\(0 ([\d.]+)% 0 0\)"/g)].map((m) => Number(m[1]));

test("read-only is an image named by its value", () => {
  const html = renderToStaticMarkup(<Rating readOnly value={4.3} />);
  expect(html).toMatch(/^<div[^>]*role="img"/);
  expect(html).toContain('aria-label="4.3 out of 5 stars"');
  expect(renderToStaticMarkup(<Rating readOnly value={3} getLabel={(v, max) => `${v} of ${max}`} />)).toContain(
    'aria-label="3 of 5"',
  );
});

test("partial stars fill to the exact fraction", () => {
  expect(fills(renderToStaticMarkup(<Rating readOnly value={4.25} />))).toEqual([0, 0, 0, 0, 75]);
});

test("values clamp to the range", () => {
  expect(fills(renderToStaticMarkup(<Rating readOnly value={9} />))).toEqual([0, 0, 0, 0, 0]);
  expect(renderToStaticMarkup(<Rating readOnly value={9} />)).toContain('aria-label="5 out of 5 stars"');
  expect(fills(renderToStaticMarkup(<Rating readOnly value={-1} />))).toEqual([100, 100, 100, 100, 100]);
});

test("sizes set the star size", () => {
  expect(renderToStaticMarkup(<Rating readOnly value={3} size="sm" />)).toContain("size-4");
  expect(renderToStaticMarkup(<Rating readOnly value={3} />)).toContain("size-5");
  expect(renderToStaticMarkup(<Rating readOnly value={3} size="lg" />)).toContain("size-6");
});

test("a filled star reaches 3:1 on the page and on cards in both themes", () => {
  const html = renderToStaticMarkup(<Rating readOnly value={5} />);
  const tag = html.match(/<svg[^>]*data-slot="rating-fill"[^>]*>/)?.[0] ?? "";
  const filled = tag.match(/class="([^"]*)"/)?.[1] ?? "";
  const lightStroke = filled.match(/(?<!dark:)stroke-foreground\/(\d+)/);
  // The filled color is a variable on the root, primary unless a className sets it.
  expect(html).toMatch(/^<div[^>]*class="[^"]*\[--rating-color:var\(--color-primary\)\]/);
  expect(filled).toContain("fill-(--rating-color)");
  expect(filled).toContain("text-(--rating-color)");
  expect(lightStroke, "a light-mode outline").not.toBeNull();
  expect(filled).toContain("dark:stroke-(--rating-color)");
  const light = themeColors("light");
  const dark = themeColors("dark");
  for (const ground of ["background", "card"]) {
    const alpha = Number(lightStroke![1]) / 100;
    expect(contrastOver(light[ground], light.foreground, alpha, light[ground]), `light ${ground}`).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(dark.primary, dark[ground]), `dark ${ground}`).toBeGreaterThanOrEqual(3);
  }
});

test("the input row is 44px tall on touch, with a 44px column per star", () => {
  const html = renderToStaticMarkup(<Rating defaultValue={3} aria-label="Rate" />);
  expect(html).toContain("pointer-coarse:h-11");
  expect(html).toContain("pointer-coarse:w-11");
});

test("keyboard focus blooms around the whole row", () => {
  const html = renderToStaticMarkup(<Rating defaultValue={3} aria-label="Rate" />);
  for (const name of ["outline-1", "-outline-offset-1", "outline-transparent", "has-focus-visible:outline-ring", "has-focus-visible:ring-2", "has-focus-visible:ring-ring/20"])
    expect(html).toContain(name);
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/rating.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});

test("the row hugs its stars inside a stretching column, so the focus ring does too", () => {
  for (const html of [renderToStaticMarkup(<Rating defaultValue={3} aria-label="Rate" />), renderToStaticMarkup(<Rating readOnly value={3} />)]) {
    expect(html.match(/^<div[^>]*class="([^"]*)"/)?.[1]).toContain("w-fit");
  }
});

test("read-only stars stay tight on touch, since there is nothing to tap", () => {
  expect(renderToStaticMarkup(<Rating readOnly value={4} />)).not.toContain("pointer-coarse:");
});

test("read-only always names the value, even when an input's aria-label is passed along", () => {
  const html = renderToStaticMarkup(<Rating readOnly defaultValue={3} aria-label="Rate this template" />);
  expect(html).toContain('aria-label="3 out of 5 stars"');
  expect(html).not.toContain("Rate this template");
});

test("getLabel names each star of an input too, so hearts or another language read right", () => {
  const html = renderToStaticMarkup(
    <Rating defaultValue={2} aria-label="Rate" getLabel={(value, max) => `${value} of ${max} hearts`} />,
  );
  for (const step of [1, 2, 3, 4, 5]) expect(html).toContain(`aria-label="${step} of 5 hearts"`);
  expect(html).not.toMatch(/aria-label="[^"]*star/);
  expect(renderToStaticMarkup(<Rating defaultValue={2} aria-label="Rate" />)).toContain('aria-label="1 star"');
});
