"use client";

import {
  ColorPicker,
  ColorPickerAlpha,
  ColorPickerArea,
  ColorPickerEyeDropper,
  ColorPickerGradientOptions,
  ColorPickerGradientStops,
  ColorPickerHue,
  ColorPickerInput,
  ColorPickerModes,
  ColorPickerPreview,
} from "@/registry/perception/ui/color-picker";

export default function ColorPickerCompact() {
  return (
    <ColorPicker modes={["solid", "gradient"]} defaultValue="#a855f7" className="w-auto gap-2.5">
      <ColorPickerModes />
      <ColorPickerGradientStops />
      <div className="flex gap-2.5">
        <ColorPickerArea className="w-44" />
        <ColorPickerHue orientation="vertical" />
        <ColorPickerAlpha orientation="vertical" />
      </div>
      {/* Sized by the square's row above, so the field never widens the picker. */}
      <div className="flex w-0 min-w-full items-center gap-2">
        <ColorPickerPreview className="size-8" />
        <ColorPickerInput>
          <ColorPickerEyeDropper />
        </ColorPickerInput>
      </div>
      <ColorPickerGradientOptions dense className="w-0 min-w-full" />
    </ColorPicker>
  );
}
