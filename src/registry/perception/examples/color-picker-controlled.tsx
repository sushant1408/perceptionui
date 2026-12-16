"use client";

import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import {
  ColorPicker,
  ColorPickerAlpha,
  ColorPickerArea,
  ColorPickerHue,
  ColorPickerInput,
} from "@/registry/perception/ui/color-picker";

export default function ColorPickerControlled() {
  const [color, setColor] = useState("#14b8a6");
  const [committed, setCommitted] = useState("#14b8a6");
  return (
    <div className="flex flex-col items-start gap-4 sm:flex-row">
      <ColorPicker value={color} onValueChange={setColor} onValueCommit={setCommitted}>
        <ColorPickerArea />
        <ColorPickerHue />
        <ColorPickerAlpha />
        <ColorPickerInput />
      </ColorPicker>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        <dt className="text-muted-foreground">Live</dt>
        <dd className="font-mono tabular-nums">{color}</dd>
        <dt className="text-muted-foreground">Committed</dt>
        <dd className="font-mono tabular-nums">{committed}</dd>
        <dd className="col-span-2 mt-2">
          <Button variant="outline" size="sm" onClick={() => setColor("#14b8a6")}>
            Reset
          </Button>
        </dd>
      </dl>
    </div>
  );
}
