import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import DialogDemo from "@/registry/perception/examples/dialog-demo";
import { registryIndex } from "../registry-index";
import { controlsIndex } from "./controls-index";
import { CustomizableStage } from "./customize-panel";
import { dialogControls } from "./dialog.controls";
import { defaults } from "./defaults";

test("at defaults, the Customize preview renders exactly the demo", () => {
  expect(renderToStaticMarkup(dialogControls.render(defaults(dialogControls)))).toBe(
    renderToStaticMarkup(<DialogDemo />),
  );
});

test.each(Object.keys(controlsIndex))("at defaults, the %s playground renders exactly its demo", (name) => {
  const def = controlsIndex[name];
  const Demo = registryIndex[`${name}-demo`];
  expect(Demo, `${name}-demo`).toBeDefined();
  expect(renderToStaticMarkup(def.render(defaults(def)))).toBe(renderToStaticMarkup(<Demo />));
});

test("every option control is a labeled select", () => {
  const html = renderToStaticMarkup(<CustomizableStage controls="button" />);
  expect(html.match(/role="combobox"/g)).toHaveLength(2);
  expect(html).not.toContain('role="radiogroup"');
  for (const label of ["Variant", "Size"]) expect(html).toContain(`>${label}</`);
});

test("the panel shows no code", () => {
  for (const name of Object.keys(controlsIndex)) {
    const html = renderToStaticMarkup(<CustomizableStage controls={name} />);
    expect(html, name).not.toMatch(/<pre|<figure/);
  }
});

test("the preview's example wrapper spans the stage, so a w-full field can fill it", () => {
  const html = renderToStaticMarkup(<CustomizableStage controls="input" />);
  expect(html).toMatch(/class="flex w-full flex-wrap items-center justify-center gap-3"/);
});

test("Replay shows only when asked for, since it presses the example's first button", () => {
  expect(renderToStaticMarkup(<CustomizableStage controls="button" />)).not.toContain('aria-label="Replay"');
  expect(renderToStaticMarkup(<CustomizableStage controls="dialog" replay />)).toContain('aria-label="Replay"');
});

test("the horizontal Field playground groups label and description beside the control", () => {
  const html = renderToStaticMarkup(controlsIndex.field.render({ orientation: "horizontal" }));
  const content = html.match(/<div data-slot="field-content"[^>]*>([\s\S]*?)<\/div>/)?.[1] ?? "";
  expect(content).toContain("Workspace name");
  expect(content).toContain("Shown to everyone you invite.");
  expect(content).not.toContain("<input");
});

test("Reset is an icon button with a tooltip, mounted even when nothing changed", () => {
  const html = renderToStaticMarkup(<CustomizableStage controls="dialog" />);
  const reset = html.match(/<button[^>]*aria-label="Reset"[^>]*>/)?.[0] ?? "";
  expect(reset).toContain('data-slot="tooltip-trigger"');
  expect(reset).toContain('data-size="icon-xs"');
  expect(reset).toContain('data-variant="ghost"');
  expect(reset).toContain("invisible");
  expect(html).toContain("lucide-rotate-ccw");
});

test("toggle rows sit close together: 32px rows, 44px on touch, 8px apart", () => {
  const html = renderToStaticMarkup(<CustomizableStage controls="dialog" />);
  const row = html.match(/<label class="([^"]*)"/)?.[1].split(" ") ?? [];
  expect(row).toEqual(expect.arrayContaining(["min-h-8", "pointer-coarse:min-h-11"]));
  expect(row).not.toContain("min-h-10");
  expect(html).toMatch(/class="flex flex-col gap-2 border-t/);
});

test("Customize toggles use the registry Switch", () => {
  const html = renderToStaticMarkup(<CustomizableStage controls="dialog" />);
  expect(html.match(/data-slot="switch"/g)).toHaveLength(2);
  expect(html.match(/data-slot="switch"[^>]*data-size="default"|data-size="default"[^>]*data-slot="switch"/g)).toHaveLength(2);
});

test("a number control is a labeled slider showing its value: Toggle Group's spacing", () => {
  const html = renderToStaticMarkup(<CustomizableStage controls="toggle-group" />);
  // Variant and Size stay selects; Spacing becomes a slider from 0 to 2.
  expect(html.match(/role="combobox"/g)).toHaveLength(2);
  const slider = html.match(/<input[^>]*type="range"[^>]*>/)?.[0] ?? "";
  expect(slider).toContain('min="0"');
  expect(slider).toContain('max="2"');
  expect(slider).toContain('value="2"');
  expect(html).toContain(">Spacing</");
});
