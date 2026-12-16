"use client";

import {
  ColorPicker,
  ColorPickerAlpha,
  ColorPickerArea,
  ColorPickerChannels,
  ColorPickerFormat,
  ColorPickerHue,
  ColorPickerInput,
} from "@/registry/perception/ui/color-picker";

export default function ColorPickerFormats() {
  return (
    <ColorPicker defaultValue="oklch(0.7 0.15 250)" defaultFormat="oklch">
      <ColorPickerArea />
      <ColorPickerHue />
      <ColorPickerAlpha />
      <div className="flex gap-2">
        <ColorPickerFormat />
        <ColorPickerInput />
      </div>
      <ColorPickerChannels />
    </ColorPicker>
  );
}
