import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { colorAt, REST_WEIGHT, THINNEST_WEIGHT, weightAt, Wordmark } from "./wordmark";

test("a letter under the pointer goes to the thinnest weight and the rest stay at rest", () => {
  expect(REST_WEIGHT).toBe(600);
  expect(THINNEST_WEIGHT).toBe(100);
  expect(weightAt(0, 100)).toBe(100);
  expect(weightAt(10_000, 100)).toBe(600);
  // Neighbors thin out less, falling off with distance.
  const near = weightAt(80, 100);
  const far = weightAt(200, 100);
  expect(near).toBeGreaterThan(100);
  expect(far).toBeGreaterThan(near);
  expect(far).toBeLessThan(600);
});

test("each letter keeps its rest width, so thinning never moves its neighbors", () => {
  const html = renderToStaticMarkup(<Wordmark />);
  expect(html.match(/data-slot="wordmark-letter"/g)).toHaveLength(12);
  // An invisible copy at the rest weight holds each letter's box.
  expect(html.match(/class="invisible[^"]*"/g)).toHaveLength(12);
  expect(html).toContain('aria-hidden="true"');
});

test("the weight springs with motion, pinned", () => {
  expect(JSON.parse(readFileSync("package.json", "utf8")).dependencies.motion).toBe("15.0.3");
  expect(readFileSync("src/components/site/wordmark.tsx", "utf8")).toContain('from "motion/react"');
});

test("a thinning letter bleeds into the brand color in step with its weight", () => {
  expect(colorAt(REST_WEIGHT)).toBe("color-mix(in oklch, var(--color-brand) 0%, var(--color-foreground))");
  expect(colorAt(THINNEST_WEIGHT)).toBe("color-mix(in oklch, var(--color-brand) 100%, var(--color-foreground))");
  expect(colorAt(350)).toBe("color-mix(in oklch, var(--color-brand) 50%, var(--color-foreground))");
});
