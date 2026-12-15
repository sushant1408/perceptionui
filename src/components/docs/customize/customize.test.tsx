import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import DialogDemo from "@/registry/perception/examples/dialog-demo";
import { exampleLoaders } from "../registry-index";
import { controlsLoaders } from "./controls-index";
import { CustomizeStage } from "./customize-panel";
import { dialogControls } from "./dialog.controls";
import { defaults } from "./defaults";

test("at defaults, the Customize preview renders exactly the demo", () => {
  expect(renderToStaticMarkup(dialogControls.render(defaults(dialogControls)))).toBe(
    renderToStaticMarkup(<DialogDemo />),
  );
});

const panel = (name: string) => controlsLoaders[name]();

test.each(Object.keys(controlsLoaders))("at defaults, the %s playground renders exactly its demo", async (name) => {
  const def = await panel(name);
  expect(exampleLoaders[`${name}-demo`], `${name}-demo`).toBeDefined();
  const { default: Demo } = await exampleLoaders[`${name}-demo`]();
  expect(renderToStaticMarkup(def.render(defaults(def)))).toBe(renderToStaticMarkup(<Demo />));
});

test("every option control is a labeled select", async () => {
  const html = renderToStaticMarkup(<CustomizeStage def={await panel("button")} />);
  expect(html.match(/role="combobox"/g)).toHaveLength(2);
  expect(html).not.toContain('role="radiogroup"');
  for (const label of ["Variant", "Size"]) expect(html).toContain(`>${label}</`);
});

test("the panel shows no code", async () => {
  for (const name of Object.keys(controlsLoaders)) {
    // Code Block's preview is code; every other panel shows only the component.
    if (name === "code-block") continue;
    const html = renderToStaticMarkup(<CustomizeStage def={await panel(name)} />);
    expect(html, name).not.toMatch(/<pre|<figure/);
  }
});

test("the preview's example wrapper spans the stage, so a w-full field can fill it", async () => {
  const html = renderToStaticMarkup(<CustomizeStage def={await panel("input")} />);
  expect(html).toMatch(/class="flex w-full flex-wrap items-center justify-center gap-3"/);
});

test("Replay shows only when asked for, since it presses the example's first button", async () => {
  expect(renderToStaticMarkup(<CustomizeStage def={await panel("button")} />)).not.toContain('aria-label="Replay"');
  expect(renderToStaticMarkup(<CustomizeStage def={await panel("dialog")} replay />)).toContain('aria-label="Replay"');
});

test("the horizontal Field playground groups label and description beside the control", async () => {
  const html = renderToStaticMarkup((await panel("field")).render({ orientation: "horizontal" }));
  const content = html.match(/<div data-slot="field-content"[^>]*>([\s\S]*?)<\/div>/)?.[1] ?? "";
  expect(content).toContain("Workspace name");
  expect(content).toContain("Shown to everyone you invite.");
  expect(content).not.toContain("<input");
});

test("Reset is an icon button with a tooltip, mounted even when nothing changed", async () => {
  const html = renderToStaticMarkup(<CustomizeStage def={await panel("dialog")} />);
  const reset = html.match(/<button[^>]*aria-label="Reset"[^>]*>/)?.[0] ?? "";
  expect(reset).toContain('data-slot="tooltip-trigger"');
  expect(reset).toContain('data-size="icon-xs"');
  expect(reset).toContain('data-variant="ghost"');
  expect(reset).toContain("invisible");
  expect(html).toContain("lucide-rotate-ccw");
});

test("toggle rows sit close together: 32px rows, 44px on touch, 8px apart", async () => {
  const html = renderToStaticMarkup(<CustomizeStage def={await panel("dialog")} />);
  const row = html.match(/<label class="([^"]*)"/)?.[1].split(" ") ?? [];
  expect(row).toEqual(expect.arrayContaining(["min-h-8", "pointer-coarse:min-h-11"]));
  expect(row).not.toContain("min-h-10");
  expect(html).toMatch(/class="flex flex-col gap-2 border-t/);
});

test("Customize toggles use the registry Switch", async () => {
  const html = renderToStaticMarkup(<CustomizeStage def={await panel("dialog")} />);
  expect(html.match(/data-slot="switch"/g)).toHaveLength(2);
  expect(html.match(/data-slot="switch"[^>]*data-size="default"|data-size="default"[^>]*data-slot="switch"/g)).toHaveLength(2);
});

test("a number control is a labeled slider showing its value: Toggle Group's spacing", async () => {
  const html = renderToStaticMarkup(<CustomizeStage def={await panel("toggle-group")} />);
  // Variant and Size stay selects; Spacing becomes a slider from 0 to 2.
  expect(html.match(/role="combobox"/g)).toHaveLength(2);
  const slider = html.match(/<input[^>]*type="range"[^>]*>/)?.[0] ?? "";
  expect(slider).toContain('min="0"');
  expect(slider).toContain('max="2"');
  expect(slider).toContain('value="2"');
  expect(html).toContain(">Spacing</");
});
