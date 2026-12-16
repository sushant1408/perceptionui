"use client";

import { ColorPicker, ColorPickerArea, ColorPickerHue } from "@/registry/perception/ui/color-picker";

export default function ColorPickerMinimal() {
  return (
    <ColorPicker defaultValue="#22c55e" alpha={false}>
      <ColorPickerArea />
      <ColorPickerHue />
    </ColorPicker>
  );
}
