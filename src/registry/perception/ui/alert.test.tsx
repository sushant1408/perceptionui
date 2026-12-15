import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "./alert";

const decode = (text: string) => text.replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const classesOf = (html: string, slot: string) =>
  decode(html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0].match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

const alert = (variant?: "default" | "destructive") =>
  renderToStaticMarkup(
    <Alert variant={variant}>
      <svg />
      <AlertTitle>Payment failed</AlertTitle>
      <AlertDescription>Your card was declined.</AlertDescription>
      <AlertAction>Retry</AlertAction>
    </Alert>,
  );

test("default is a status, destructive an alert", () => {
  expect(alert()).toContain('role="status"');
  expect(alert("destructive")).toContain('role="alert"');
  expect(alert("destructive")).toContain('data-variant="destructive"');
});

test("a 12px card-colored container", () => {
  expect(classesOf(alert(), "alert")).toEqual(
    expect.arrayContaining(["rounded-xl", "border", "bg-card", "text-card-foreground", "px-4", "py-3", "text-sm"]),
  );
});

test("an icon sets the two-column grid", () => {
  expect(classesOf(alert(), "alert")).toEqual(
    expect.arrayContaining(["has-[>svg]:grid-cols-[--spacing(4)_1fr]", "has-[>svg]:gap-x-3", "[&>svg]:translate-y-0.5"]),
  );
});

test("an action sits top-right and the text makes room", () => {
  const html = alert();
  expect(classesOf(html, "alert-action")).toEqual(expect.arrayContaining(["absolute", "end-3", "top-2.5"]));
  expect(classesOf(html, "alert")).toContain("has-data-[slot=alert-action]:pe-24");
});

test("destructive turns all the text red, solid, since 90% red falls below AA on the dark card", () => {
  const got = classesOf(alert("destructive"), "alert");
  expect(got).toEqual(expect.arrayContaining(["text-destructive", "*:data-[slot=alert-description]:text-destructive"]));
  expect(got.join(" ")).not.toMatch(/text-destructive\/\d/);
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/alert.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});

test("the amber example's text passes AA in both themes", async () => {
  const { contrastRatio, parseOklch } = await import("@/brand/contrast");
  const css = readFileSync("src/app/reset-colors.css", "utf8");
  const amber = (step: number) => {
    const raw = css.match(new RegExp(`--color-amber-${step}: oklch\\(([\\d.]+)% ([\\d.]+) ([\\d.]+)\\)`))!;
    return parseOklch(`oklch(${Number(raw[1]) / 100} ${raw[2]} ${raw[3]})`);
  };
  // Light: title amber-900 and description amber-800 on amber-50. Dark: amber-50 and amber-200 on amber-950.
  for (const [text, ground] of [[900, 50], [800, 50], [50, 950], [200, 950]]) {
    expect(contrastRatio(amber(text), amber(ground)), `${text} on ${ground}`).toBeGreaterThanOrEqual(4.5);
  }
});
