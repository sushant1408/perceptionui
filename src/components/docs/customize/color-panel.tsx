"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { resolveColor } from "@/registry/perception/backgrounds/kit/colors";
import { Button } from "@/registry/perception/ui/button";
import { ColorPicker, ColorPickerArea, ColorPickerEyeDropper, ColorPickerHue, ColorPickerInput } from "@/registry/perception/ui/color-picker";

/** The picker reads plain colors, not CSS variables, so it opens on the color the variable has now. */
function toHex(css: string) {
  const channels = resolveColor(document.body, css).map((n) => Math.round(n * 255).toString(16).padStart(2, "0"));
  return `#${channels.join("")}`;
}

/** What a color control opens: a picker, and the way back to the theme's own color. */
export default function ColorPanel({ value, initial, onChange }: { value: string; initial: string; onChange: (value: string) => void }) {
  const [initialHex] = useState(() => toHex(initial));
  const untouched = value === initial;
  return (
    <ColorPicker value={untouched ? initialHex : value} onValueChange={onChange} alpha={false}>
      <ColorPickerArea />
      <ColorPickerHue />
      <ColorPickerInput>
        <ColorPickerEyeDropper />
      </ColorPickerInput>
      <Button variant="ghost" size="sm" disabled={untouched} onClick={() => onChange(initial)}>
        <RotateCcw aria-hidden />
        Use {initial}
      </Button>
    </ColorPicker>
  );
}
