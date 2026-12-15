import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Progress, ProgressLabel, ProgressValue } from "./progress";

const classesOf = (html: string, slot: string) =>
  (html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0].match(/class="([^"]*)"/)?.[1] ?? "").split(" ");

const progress = (value: number | null) =>
  renderToStaticMarkup(
    <Progress value={value} locale="en-US">
      <ProgressLabel>Upload progress</ProgressLabel>
      <ProgressValue />
    </Progress>,
  );

test("the track is 4px and the indicator primary", () => {
  const html = progress(66);
  expect(classesOf(html, "progress-track")).toEqual(
    expect.arrayContaining(["h-1", "w-full", "overflow-hidden", "rounded-full", "bg-muted"]),
  );
  expect(classesOf(html, "progress-indicator")).toEqual(expect.arrayContaining(["h-full", "rounded-full", "bg-primary"]));
  expect(html).toContain("width:66%");
});

test("the indicator eases its width and stops easing under reduced motion", () => {
  expect(classesOf(progress(66), "progress-indicator")).toEqual(
    expect.arrayContaining(["transition-[width]", "duration-500", "ease-out", "motion-reduce:transition-none"]),
  );
});

test("indeterminate is a centered third of the track, so it never reads as complete, and pulses only when motion is allowed", () => {
  const html = progress(null);
  expect(html).toContain("data-indeterminate");
  const got = classesOf(html, "progress-indicator");
  expect(got).toEqual(
    expect.arrayContaining(["data-indeterminate:mx-auto", "data-indeterminate:w-1/3", "data-indeterminate:bg-primary/60", "motion-safe:data-indeterminate:animate-pulse"]),
  );
  expect(got).not.toContain("data-indeterminate:w-full");
  expect(got).not.toContain("animate-pulse");
});

test("the value uses tabular figures at the end of the row", () => {
  expect(classesOf(progress(66), "progress-value")).toEqual(
    expect.arrayContaining(["ms-auto", "tabular-nums", "text-muted-foreground"]),
  );
});

test("no value means no number and no aria-valuenow", () => {
  const html = progress(null);
  expect(html).not.toContain("aria-valuenow");
  expect(html).toMatch(/data-slot="progress-value"[^>]*><\/span>/);
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/progress.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
