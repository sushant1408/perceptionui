"use client";

import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerFormat,
  ColorPickerHue,
  ColorPickerInput,
  ColorPickerPreview,
} from "@/registry/perception/ui/color-picker";

export default function ColorPickerNoAlpha() {
  return (
    <ColorPicker defaultValue="#f97316" alpha={false}>
      <ColorPickerArea />
      <div className="flex items-center gap-3">
        <ColorPickerPreview className="size-6" />
        <ColorPickerHue className="flex-1" />
      </div>
      <div className="flex gap-2">
        <ColorPickerFormat />
        <ColorPickerInput />
      </div>
    </ColorPicker>
  );
}
