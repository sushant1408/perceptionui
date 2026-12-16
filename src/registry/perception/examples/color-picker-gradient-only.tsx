"use client";

import { useState } from "react";
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerGradient,
  ColorPickerHue,
  ColorPickerInput,
} from "@/registry/perception/ui/color-picker";

export default function ColorPickerGradientOnly() {
  const [gradient, setGradient] = useState("linear-gradient(135deg in oklch, #f97316 0%, #ec4899 50%, #6366f1 100%)");
  return (
    <div className="flex flex-col items-center gap-4">
      <div
        aria-hidden
        className="h-20 w-full max-w-66 rounded-lg shadow-[inset_0_0_0_1px_oklch(0_0_0/0.1)] dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.1)]"
        style={{ background: gradient }}
      />
      <ColorPicker modes={["gradient"]} value={gradient} onValueChange={setGradient} alpha={false}>
        <ColorPickerGradient />
        <ColorPickerArea />
        <ColorPickerHue />
        <ColorPickerInput />
      </ColorPicker>
    </div>
  );
}
