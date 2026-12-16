"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerHue,
  ColorPickerInput,
  ColorPickerSwatches,
} from "@/registry/perception/ui/color-picker";

const brand = ["#0f172a", "#334155", "#94a3b8", "#f8fafc", "#89b307", "#d9f99d"];

export default function ColorPickerSwatchesExample() {
  const [color, setColor] = useState("#89b307");
  const [saved, setSaved] = useState(brand);
  const isSaved = saved.includes(color);
  return (
    <ColorPicker value={color} onValueChange={setColor} alpha={false}>
      <ColorPickerArea />
      <ColorPickerHue />
      <ColorPickerInput />
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">Saved colors</span>
        <Button
          variant="ghost"
          size="xs"
          disabled={isSaved || saved.length >= 12}
          onClick={() => setSaved((colors) => [...colors, color])}
        >
          <Plus data-icon="inline-start" aria-hidden />
          Save color
        </Button>
      </div>
      <ColorPickerSwatches colors={saved} />
    </ColorPicker>
  );
}
