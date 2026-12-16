"use client";

import { createElement } from "react";
import {
  ColorPicker,
  ColorPickerAlpha,
  ColorPickerArea,
  ColorPickerEyeDropper,
  ColorPickerFormat,
  ColorPickerGradient,
  ColorPickerHue,
  ColorPickerInput,
  ColorPickerModes,
  ColorPickerPreview,
  ColorPickerSwatches,
} from "@/registry/perception/ui/color-picker";
import { Separator } from "@/registry/perception/ui/separator";
import { addImport, setAttribute } from "./code";
import type { ControlsDef } from "./types";

const swatches = ["#ef4444", "#f97316", "#f59e0b", "#eab308", "#84cc16", "#22c55e", "#14b8a6", "#06b6d4", "#3b82f6", "#6366f1", "#a855f7", "#ec4899"];
const gradient = "linear-gradient(90deg in oklch, #89b307 0%, #3b82f6 100%)";
const MODES = { Color: undefined, Gradient: ["gradient"], Both: ["solid", "gradient"] } as const;
type ModeChoice = keyof typeof MODES;

/** Removes every line of `source` that contains `needle`. */
const dropLines = (source: string, needle: string) =>
  source
    .split("\n")
    .filter((line) => !line.includes(needle))
    .join("\n");

/** The demo picker with the panel's format, transparency, swatches and modes. At defaults it renders exactly `color-picker-demo.tsx`. */
export const colorPickerControls: ControlsDef = {
  controls: [
    {
      kind: "select",
      prop: "format",
      label: "Format",
      options: ["hex", "rgb", "hsl", "oklch"],
      default: "hex",
      code: [{ tag: "ColorPicker", prop: "defaultFormat", value: (choice) => (choice === "hex" ? null : String(choice)), first: true }],
    },
    {
      kind: "toggle",
      prop: "alpha",
      label: "Transparency",
      default: true,
      code: [{ tag: "ColorPicker", value: (choice) => (choice ? null : false), first: true }],
    },
    {
      kind: "toggle",
      prop: "swatches",
      label: "Swatches",
      default: true,
      code: (source, choice) => {
        if (choice) return source;
        let next = dropLines(dropLines(dropLines(source, "<Separator />"), "<ColorPickerSwatches"), "const swatches = ");
        next = dropLines(next, 'import { Separator }');
        next = next.replace(/\n {2}ColorPickerSwatches,/, "");
        return next.replace(/\n\n\n/g, "\n\n");
      },
    },
    {
      kind: "select",
      prop: "modes",
      label: "Modes",
      options: ["Color", "Gradient", "Both"],
      default: "Color",
      code: (source, choice) => {
        const modes = MODES[choice as ModeChoice];
        if (!modes) return source;
        let next = setAttribute(source, "ColorPicker", "modes", { expr: JSON.stringify(modes).replace(/,/g, ", ") }, { first: true });
        if (choice === "Gradient") next = setAttribute(next, "ColorPicker", "defaultValue", gradient, { first: true });
        const parts = choice === "Both" ? ["ColorPickerModes", "ColorPickerGradient"] : ["ColorPickerGradient"];
        next = next.replace(/(<ColorPicker\s[^>]*>\n)(\s*)/, (_, open: string, indent: string) => `${open}${parts.map((part) => `${indent}<${part} />\n`).join("")}${indent}`);
        for (const part of parts) next = addImport(next, "@/registry/perception/ui/color-picker", part);
        return next;
      },
    },
  ],
  render: (values) => {
    const modes = MODES[values.modes as ModeChoice];
    const props = {
      defaultValue: values.modes === "Gradient" ? gradient : "#3b82f6",
      ...(values.format === "hex" ? {} : { defaultFormat: values.format as "rgb" | "hsl" | "oklch" }),
      ...(values.alpha ? {} : { alpha: false }),
      ...(modes ? { modes: [...modes] } : {}),
    };
    // Children go in as separate arguments, not wrapped in fragments, so at defaults the tree (and every
    // generated id) is exactly the demo's.
    const parts = [
      ...(modes ? [<ColorPickerModes key="modes" />, <ColorPickerGradient key="gradient" />] : []),
      <ColorPickerArea key="area" />,
      <div key="sliders" className="flex items-center gap-3">
        <ColorPickerPreview />
        <div className="flex flex-1 flex-col gap-3">
          <ColorPickerHue />
          <ColorPickerAlpha />
        </div>
      </div>,
      <div key="text" className="flex gap-2">
        <ColorPickerFormat />
        <ColorPickerInput>
          <ColorPickerEyeDropper />
        </ColorPickerInput>
      </div>,
      ...(values.swatches ? [<Separator key="separator" />, <ColorPickerSwatches key="swatches" colors={swatches} />] : []),
    ];
    // A new picker per mode and format, so each starts from its own default value.
    return createElement(ColorPicker, { key: `${values.modes}-${values.format}`, ...props }, ...parts);
  },
};
