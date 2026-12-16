import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { ColorPicker, ColorPickerAlpha, ColorPickerArea, ColorPickerHue, ColorPickerPreview } from "./color-picker";

const source = readFileSync("src/registry/perception/ui/color-picker.tsx", "utf8");
const slot = (html: string, name: string) => html.match(new RegExp(`<[^>]*data-slot="${name}"[^>]*>`))?.[0] ?? "";

const picker = renderToStaticMarkup(
  <ColorPicker defaultValue="#3b82f6">
    <ColorPickerArea />
    <ColorPickerPreview />
    <ColorPickerHue />
    <ColorPickerAlpha />
  </ColorPicker>,
);

test("the area and thumbs match the prototype sizes", () => {
  expect(slot(picker, "color-picker")).toContain("w-66");
  expect(slot(picker, "color-picker-area")).toMatch(/\bh-44\b/);
  expect(slot(picker, "color-picker-area")).toMatch(/\brounded-lg\b/);
  for (const thumb of ["color-picker-area-thumb", "color-picker-hue-thumb", "color-picker-alpha-thumb"]) {
    const tag = slot(picker, thumb);
    expect(tag, thumb).toMatch(/\bsize-4\b/);
    expect(tag, thumb).toContain("border-2 border-white");
    expect(tag, thumb).toContain("shadow-[0_0_0_1px_oklch(0_0_0/0.25),0_1px_3px_oklch(0_0_0/0.3)]");
  }
  expect(slot(picker, "color-picker-hue-track")).toMatch(/\bh-3\b/);
});

test("sliders stop their thumbs inside the track", () => {
  expect(source.match(/thumbAlignment="edge"/g)?.length).toBeGreaterThanOrEqual(1);
});

test("alpha sits on a checkerboard", () => {
  expect(slot(picker, "color-picker-alpha-track")).toContain("bg-[length:8px_8px]");
  expect(slot(picker, "color-picker-preview")).toContain("bg-[length:8px_8px]");
});

test("touch targets reach 44px", () => {
  expect(slot(picker, "color-picker-hue-control")).toContain("pointer-coarse:h-11");
  expect(slot(picker, "color-picker-hue-thumb")).toContain("pointer-coarse:before:size-11");
});

test("the area is drawn in CSS at the hue, and the thumb sits at the color", () => {
  const area = slot(picker, "color-picker-area");
  expect(area).toMatch(/hsl\(217\.\d+ 100% 50%\)/);
  expect(area).toContain("linear-gradient(to top, #000, transparent)");
  expect(slot(picker, "color-picker-area-thumb")).toMatch(/left:7\d\.\d+%/);
});

test("no site-only tokens", () => {
  expect(source).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});

test("an upright slider stretches to its row instead of a percentage height, which a content-sized row resolves to 0", () => {
  const html = renderToStaticMarkup(
    <ColorPicker>
      <ColorPickerHue orientation="vertical" />
    </ColorPicker>,
  );
  const root = html.match(/data-slot="color-picker-hue"[^>]*class="([^"]*)"/)?.[1] ?? html.match(/class="([^"]*)"[^>]*data-slot="color-picker-hue"/)?.[1] ?? "";
  expect(root.split(" ")).toContain("self-stretch");
  expect(root.split(" ")).not.toContain("h-full");
});
