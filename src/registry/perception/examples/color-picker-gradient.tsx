"use client";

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

const swatches = ["#ef4444", "#f97316", "#f59e0b", "#eab308", "#84cc16", "#22c55e", "#14b8a6", "#06b6d4", "#3b82f6", "#6366f1", "#a855f7", "#ec4899"];

export default function ColorPickerGradientExample() {
  return (
    <ColorPicker modes={["solid", "gradient"]} defaultValue="linear-gradient(90deg in oklch, #89b307 0%, #3b82f6 100%)">
      <ColorPickerModes />
      <ColorPickerGradient />
      <ColorPickerArea />
      <div className="flex items-center gap-3">
        <ColorPickerPreview />
        <div className="flex flex-1 flex-col gap-3">
          <ColorPickerHue />
          <ColorPickerAlpha />
        </div>
      </div>
      <div className="flex gap-2">
        <ColorPickerFormat />
        <ColorPickerInput>
          <ColorPickerEyeDropper />
        </ColorPickerInput>
      </div>
      <Separator />
      <ColorPickerSwatches colors={swatches} />
    </ColorPicker>
  );
}
