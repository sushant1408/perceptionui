import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { contrastRatio } from "@/brand/contrast";
import { themeColors } from "@/brand/theme-colors";
import { Skeleton } from "./skeleton";

const classes = (html: string) => (html.match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

const breath = ["after:absolute", "after:inset-0", "after:rounded-[inherit]", "after:bg-foreground/7", "after:opacity-0"];

test("a skeleton is an accent block that breathes only when motion is allowed", () => {
  const got = classes(renderToStaticMarkup(<Skeleton />));
  expect(got).toEqual(expect.arrayContaining(["relative", "overflow-hidden", "rounded-md", "bg-accent", ...breath]));
  expect(got).toContain("motion-safe:after:animate-skeleton-breathe");
  expect(got).not.toContain("bg-muted");
  expect(got).not.toContain("animate-pulse");
  expect(got).not.toContain("motion-safe:animate-pulse");
});

test("wave lags each bone by its place in the reading order", () => {
  const html = renderToStaticMarkup(<Skeleton variant="wave" />);
  const got = classes(html);
  expect(got).toEqual(expect.arrayContaining(breath));
  expect(got).toContain("motion-safe:after:animate-skeleton-wave");
  // The stagger is part of animate-skeleton-wave; a separate delay utility would lose to its shorthand.
  expect(got.filter((c) => c.includes("animation-delay"))).toEqual([]);
  expect(got).not.toContain("motion-safe:after:animate-skeleton-breathe");
  expect(html).toContain('data-variant="wave"');
});

test("shimmer's band only exists while motion is allowed, white in light and the text color in dark", () => {
  const got = classes(renderToStaticMarkup(<Skeleton variant="shimmer" />));
  expect(got).toEqual(
    expect.arrayContaining([
      "[--skeleton-gleam:color-mix(in_oklch,white_60%,transparent)]",
      // --foreground, like the breath overlay, so the gleam resolves on each bone (a .dark section in a light page).
      "dark:[--skeleton-gleam:color-mix(in_oklch,var(--foreground)_7%,transparent)]",
      "bg-fixed",
      "bg-no-repeat",
      "bg-size-[420px_100%]",
      "motion-safe:bg-[linear-gradient(90deg,transparent,var(--skeleton-gleam),transparent)]",
      "motion-safe:animate-skeleton-shimmer",
    ]),
  );
  // With reduced motion there is no gradient at all, so no band is left frozen at the screen's edge.
  expect(got.filter((c) => c.startsWith("bg-[linear-gradient"))).toEqual([]);
  expect(got.filter((c) => c.startsWith("after:"))).toEqual([]);
});

test("in dark mode a bone shows on a card", () => {
  const dark = themeColors("dark");
  expect(dark.accent).not.toEqual(dark.card);
  expect(contrastRatio(dark.accent, dark.card)).toBeGreaterThan(1.1);
});

test("a skeleton is hidden from screen readers", () => {
  const html = renderToStaticMarkup(<Skeleton />);
  expect(html).toContain('aria-hidden="true"');
  expect(html).toContain('data-slot="skeleton"');
});

test("a className size and shape win", () => {
  const got = classes(renderToStaticMarkup(<Skeleton className="absolute size-10 rounded-full" />));
  expect(got).toEqual(expect.arrayContaining(["absolute", "size-10", "rounded-full"]));
  expect(got).not.toContain("rounded-md");
  expect(got).not.toContain("relative");
});

test("the skeleton installs one file and the perceptionui package", () => {
  const item = JSON.parse(readFileSync("registry.json", "utf8")).items.find((i: { name: string }) => i.name === "skeleton");
  expect(item.dependencies).toEqual(["perceptionui"]);
  expect(Object.keys(item.css ?? {})).toContain('@import "perceptionui/tailwind.css"');
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/skeleton.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
