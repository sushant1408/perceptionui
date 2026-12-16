"use client";

import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import {
  ColorPicker,
  ColorPickerAlpha,
  ColorPickerArea,
  ColorPickerEyeDropper,
  ColorPickerHue,
  ColorPickerInput,
  ColorPickerPreview,
} from "@/registry/perception/ui/color-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/perception/ui/popover";

export default function ColorPickerPopover() {
  const [color, setColor] = useState("#ec4899");
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" className="font-mono" />}>
        <span aria-hidden className="size-4 rounded-sm shadow-[inset_0_0_0_1px_oklch(0_0_0/0.1)]" style={{ background: color }} />
        {color}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-3">
        <ColorPicker value={color} onValueChange={setColor}>
          <ColorPickerArea />
          <div className="flex items-center gap-3">
            <ColorPickerPreview />
            <div className="flex flex-1 flex-col gap-3">
              <ColorPickerHue />
              <ColorPickerAlpha />
            </div>
          </div>
          <ColorPickerInput>
            <ColorPickerEyeDropper />
          </ColorPickerInput>
        </ColorPicker>
      </PopoverContent>
    </Popover>
  );
}
