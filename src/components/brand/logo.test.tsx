import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Logo, LogoMark } from "@/components/brand/logo";
import { LogoAnimated, shouldTrackPointer } from "@/components/brand/logo-animated";
import { frontLayerPath, logoSvg } from "@/components/brand/logo-geometry";

test("front layer path is rect with window hole", () => {
  expect(frontLayerPath()).toBe(
    "M27 36H51A13 13 0 0 1 64 49V73A13 13 0 0 1 51 86H27A13 13 0 0 1 14 73V49A13 13 0 0 1 27 36Z" +
      "M40 50A10 10 0 1 0 60 50A10 10 0 1 0 40 50Z",
  );
});

test("logoSvg is standalone with the given colors", () => {
  const svg = logoSvg({ front: "#71726e", back: "#bcf610" }, 32);
  expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
  expect(svg).toContain('width="32"');
  expect(svg).toContain('<rect x="36" y="14" width="50" height="50" rx="13" fill="#bcf610"');
  expect(svg).toContain('fill-rule="evenodd"');
  expect(svg).toContain('fill="#71726e"');
});

test("LogoMark is decorative by default and labelled with title", () => {
  expect(renderToStaticMarkup(<LogoMark />)).toContain('aria-hidden="true"');
  const labelled = renderToStaticMarkup(<LogoMark title="PerceptionUI" />);
  expect(labelled).toContain('role="img"');
  expect(labelled).toContain('aria-label="PerceptionUI"');
  expect(labelled).not.toContain("aria-hidden");
});

test("LogoMark uses theme variables, not literal colors", () => {
  const html = renderToStaticMarkup(<LogoMark />);
  expect(html).toContain("var(--color-logo-back)");
  expect(html).toContain("var(--color-logo-front)");
});

test("Logo renders the wordmark as text", () => {
  expect(renderToStaticMarkup(<Logo />)).toContain(">perceptionui<");
});

test("two animated logos get distinct mask ids", () => {
  const html = renderToStaticMarkup(
    <>
      <LogoAnimated />
      <LogoAnimated />
    </>,
  );
  const ids = [...html.matchAll(/<mask id="([^"]+)"/g)].map((m) => m[1]);
  expect(ids).toHaveLength(2);
  expect(new Set(ids).size).toBe(2);
  for (const id of ids) expect(html).toContain(`url(#${id})`);
});

test("animated logo server render is the visible rest state", () => {
  const html = renderToStaticMarkup(<LogoAnimated />);
  expect(html).not.toMatch(/opacity:\s*0/);
  expect(html).toContain('aria-hidden="true"');
});

test("entrance runs in CSS from first paint, so hydration can't hide the mark", () => {
  const html = renderToStaticMarkup(<LogoAnimated />);
  for (const part of ["back", "front", "window"]) expect(html).toContain(`data-logo-enter="${part}"`);
  const css = readFileSync("src/app/globals.css", "utf8");
  expect(css).toMatch(/@media \(prefers-reduced-motion: no-preference\)\s*\{[^]*\[data-logo-enter="window"\]/);
  expect(readFileSync("src/components/brand/logo-animated.tsx", "utf8")).not.toContain(".animate(");
});

test.each([
  [{ finePointer: true, reducedMotion: false, onScreen: true }, true],
  [{ finePointer: true, reducedMotion: false, onScreen: false }, false],
  [{ finePointer: false, reducedMotion: false, onScreen: true }, false],
  [{ finePointer: true, reducedMotion: true, onScreen: true }, false],
])("parallax tracks the pointer only when it can be seen and felt: %o", (state, expected) => {
  expect(shouldTrackPointer(state)).toBe(expected);
});

test("the lockup marks itself so a wrapping link can be styled", () => {
  expect(renderToStaticMarkup(<Logo />)).toMatch(/^<span data-logo="" /);
});
