"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { ColorPicker, ColorPickerArea, ColorPickerEyeDropper, ColorPickerHue, ColorPickerInput } from "@/registry/perception/ui/color-picker";

/** What a color control opens: a picker, and the way back to the theme's own color where there is one. */
export default function ColorPanel({
  hex,
  untouched,
  onChange,
  onReset,
}: {
  hex: string;
  untouched: boolean;
  onChange: (hex: string) => void;
  onReset?: () => void;
}) {
  return (
    <ColorPicker value={hex} onValueChange={onChange} alpha={false}>
      <ColorPickerArea />
      <ColorPickerHue />
      <ColorPickerInput>
        <ColorPickerEyeDropper />
      </ColorPickerInput>
      {onReset && (
        <Button variant="ghost" size="sm" disabled={untouched} onClick={onReset}>
          <RotateCcw aria-hidden />
          Use theme color
        </Button>
      )}
    </ColorPicker>
  );
}
