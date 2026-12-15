// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Spinner, type SpinnerOwnProps } from "./spinner";

type Variant = NonNullable<SpinnerOwnProps["variant"]>;
const variants: Variant[] = ["ring", "arc", "ticks", "dots", "bars", "pulse", "grid"];

const host = (html: string) => {
  const root = document.createElement("div");
  root.innerHTML = html;
  return root.firstElementChild as SVGElement;
};
const classes = (el: Element | null) => (el?.getAttribute("class") ?? "").split(/\s+/);
const render = (variant?: Variant, className?: string) => host(renderToStaticMarkup(<Spinner variant={variant} className={className} />));

test("every variant is a 16px status named Loading in the text color", () => {
  for (const variant of variants) {
    const svg = render(variant);
    expect(svg.getAttribute("role"), variant).toBe("status");
    expect(svg.getAttribute("aria-label"), variant).toBe("Loading");
    expect(svg.getAttribute("data-slot"), variant).toBe("spinner");
    expect(svg.getAttribute("data-variant"), variant).toBe(variant);
    expect(classes(svg), variant).toContain("size-4");
    expect(svg.outerHTML, variant).toContain("currentColor");
  }
});

test("ring stays the default and turns at 800ms", () => {
  const svg = render();
  expect(svg.getAttribute("data-variant")).toBe("ring");
  expect(classes(svg)).toEqual(expect.arrayContaining(["animate-spin", "[animation-duration:800ms]", "motion-reduce:animate-none"]));
});

test("each variant uses its animation, staggered by its step", () => {
  const delays = (variant: Variant, selector: string) =>
    [...render(variant).querySelectorAll(selector)].map((el) => (el as SVGElement).style.animationDelay);
  const animated = (variant: Variant, selector: string, name: string) =>
    [...render(variant).querySelectorAll(selector)].every((el) => classes(el).includes(name));

  expect(animated("arc", "g", "animate-spinner-turn")).toBe(true);
  expect(animated("arc", "[pathLength]", "animate-spinner-arc")).toBe(true);
  expect(animated("ticks", "line", "animate-spinner-fade")).toBe(true);
  expect(delays("ticks", "line")).toEqual(["-800ms", "-700ms", "-600ms", "-500ms", "-400ms", "-300ms", "-200ms", "-100ms"]);
  expect(animated("dots", "circle", "animate-spinner-dot")).toBe(true);
  expect(delays("dots", "circle")).toEqual(["0ms", "140ms", "280ms"]);
  expect(animated("bars", "rect", "animate-spinner-bar")).toBe(true);
  expect(delays("bars", "rect")).toEqual(["0ms", "120ms", "240ms"]);
  expect(animated("pulse", "[data-ring]", "animate-spinner-pulse")).toBe(true);
  expect(delays("pulse", "[data-ring]")).toEqual(["0ms", "600ms"]);
  expect(animated("grid", "rect", "animate-spinner-cell")).toBe(true);
  // A diagonal wave: each square waits 110ms per row and column from the top left.
  expect(delays("grid", "rect")).toEqual(["0ms", "110ms", "220ms", "110ms", "220ms", "330ms", "220ms", "330ms", "440ms"]);
});

test("nothing turns or travels with reduced motion", () => {
  expect(classes(render("arc").querySelector("g"))).toContain("motion-reduce:animate-none");
  expect(classes(render("arc").querySelector("[pathLength]"))).toEqual(
    expect.arrayContaining(["motion-reduce:animate-none", "motion-reduce:[stroke-dasharray:30_100]"]),
  );
  for (const el of render("bars").querySelectorAll("rect")) expect(classes(el)).toContain("motion-reduce:animate-none");
  for (const el of render("pulse").querySelectorAll("[data-ring]")) expect(classes(el)).toContain("motion-reduce:animate-none");
  // These only fade, so they keep fading, at half speed, and the dots stop rising.
  for (const el of render("dots").querySelectorAll("circle")) expect(classes(el)).toContain("motion-reduce:animate-spinner-dot-fade");
  for (const el of render("ticks").querySelectorAll("line")) expect(classes(el)).toContain("motion-reduce:[animation-duration:1600ms]");
  for (const el of render("grid").querySelectorAll("rect")) expect(classes(el)).toContain("motion-reduce:[animation-duration:2200ms]");
});

test("a className size wins", () => {
  for (const variant of variants) {
    const got = classes(render(variant, "size-6"));
    expect(got, variant).toContain("size-6");
    expect(got, variant).not.toContain("size-4");
  }
});

test("its own aria-label wins", () => {
  const svg = host(renderToStaticMarkup(<Spinner variant="dots" aria-label="Saving" />));
  expect(svg.getAttribute("aria-label")).toBe("Saving");
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/spinner.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
