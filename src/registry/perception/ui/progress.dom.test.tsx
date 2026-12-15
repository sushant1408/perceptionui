// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { Progress, ProgressLabel, ProgressValue } from "./progress";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

test("it is a progressbar with its value, named by its label", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () =>
    createRoot(host).render(
      <Progress value={66} locale="en-US">
        <ProgressLabel>Upload progress</ProgressLabel>
        <ProgressValue />
      </Progress>,
    ),
  );
  const bar = host.querySelector('[role="progressbar"]')!;
  expect(bar.getAttribute("aria-valuenow")).toBe("66");
  expect(bar.getAttribute("aria-valuetext")).toBe("66%");
  const label = host.querySelector('[data-slot="progress-label"]')!;
  expect(bar.getAttribute("aria-labelledby")).toBe(label.id);
  expect(host.querySelector('[data-slot="progress-value"]')?.textContent).toBe("66%");
});

async function circle(props: Parameters<typeof Progress>[0]) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(<Progress locale="en-US" aria-label="Upload" variant="circular" {...props} />));
  const part = (slot: string) => host.querySelector(`[data-slot="${slot}"]`);
  return { host, ring: part("progress-circle"), track: part("progress-circle-track"), indicator: part("progress-circle-indicator") };
}
const classes = (el: Element | null) => (el?.getAttribute("class") ?? "").split(/\s+/);

test("the bar is still the default", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(<Progress value={40} aria-label="Upload" locale="en-US" />));
  expect(host.querySelector('[data-slot="progress-track"]')).not.toBeNull();
  expect(host.querySelector('[data-slot="progress-circle"]')).toBeNull();
});

test("circular draws a 40px ring at the value, still a named progressbar", async () => {
  const { host, ring, track, indicator } = await circle({ value: 66, children: <span data-testid="inside">66%</span> });
  const bar = host.querySelector('[role="progressbar"]')!;
  expect(bar.getAttribute("aria-valuenow")).toBe("66");
  expect(bar.getAttribute("aria-label")).toBe("Upload");
  expect(classes(bar)).toContain("size-10");
  expect(ring?.getAttribute("aria-hidden")).toBe("true");
  expect(classes(track)).toContain("text-muted");
  expect(track?.getAttribute("stroke-width")).toBe("3");
  expect(classes(indicator)).toContain("text-primary");
  expect(indicator?.getAttribute("pathLength")).toBe("100");
  expect(indicator?.getAttribute("stroke-linecap")).toBe("round");
  expect(indicator?.getAttribute("stroke-dashoffset")).toBe("34");
  // Children sit in the middle of the ring, in the same grid cell.
  expect(host.querySelector('[data-testid="inside"]')?.parentElement).toBe(bar);
  expect(classes(bar)).toEqual(expect.arrayContaining(["inline-grid", "place-items-center"]));
});

test("the ring follows a custom range and stays in bounds", async () => {
  expect((await circle({ value: 3, max: 5 })).indicator?.getAttribute("stroke-dashoffset")).toBe("40");
  expect((await circle({ value: 15, min: 10, max: 20 })).indicator?.getAttribute("stroke-dashoffset")).toBe("50");
  expect((await circle({ value: 140 })).indicator?.getAttribute("stroke-dashoffset")).toBe("0");
  expect((await circle({ value: -5 })).indicator?.getAttribute("stroke-dashoffset")).toBe("100");
});

test("an unknown amount turns a quarter arc, still with reduced motion", async () => {
  const { indicator, ring } = await circle({ value: null });
  expect(indicator?.getAttribute("stroke-dashoffset")).toBe("75");
  expect(classes(ring)).toEqual(
    expect.arrayContaining(["animate-spin", "[animation-duration:1000ms]", "motion-reduce:animate-none"]),
  );
});

test("the value animates over 500ms like the bar", async () => {
  const { indicator, ring } = await circle({ value: 20 });
  expect(classes(indicator)).toEqual(
    expect.arrayContaining(["transition-[stroke-dashoffset]", "duration-500", "ease-out", "motion-reduce:transition-none"]),
  );
  expect(classes(ring)).not.toContain("animate-spin");
});

test("an empty ring draws no dot at the top", async () => {
  // A round cap on a zero-length dash still paints a dot, which reads as a sliver of progress.
  expect((await circle({ value: 0 })).indicator?.getAttribute("stroke-linecap")).toBe("butt");
  expect((await circle({ value: 1 })).indicator?.getAttribute("stroke-linecap")).toBe("round");
});

test("a ProgressValue in the ring takes the ring's look, and its own className wins", async () => {
  const value = async (className?: string) =>
    (await circle({ value: 66, children: <ProgressValue className={className} /> })).host.querySelector('[data-slot="progress-value"]');
  const plain = classes(await value());
  expect(plain).toEqual(expect.arrayContaining(["text-[11px]", "font-medium", "text-foreground", "tabular-nums"]));
  expect(plain).not.toContain("ms-auto");
  const custom = classes(await value("text-sm"));
  expect(custom).toContain("text-sm");
  expect(custom).not.toContain("text-[11px]");
  // The root no longer styles its child from above, where a child's className couldn't win.
  const { host } = await circle({ value: 66 });
  expect(host.querySelector('[role="progressbar"]')?.getAttribute("class")).not.toContain("data-slot=progress-value");
});
