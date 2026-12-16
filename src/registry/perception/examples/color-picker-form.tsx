"use client";

import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerHue,
  ColorPickerInput,
} from "@/registry/perception/ui/color-picker";
import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";

export default function ColorPickerForm() {
  const [saved, setSaved] = useState<string | null>(null);
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSaved(String(new FormData(event.currentTarget).get("accent")));
      }}
    >
      <Field>
        <FieldLabel>Accent color</FieldLabel>
        <ColorPicker name="accent" defaultValue="#6366f1" alpha={false}>
          <ColorPickerArea />
          <ColorPickerHue />
          <ColorPickerInput />
        </ColorPicker>
        <FieldDescription>Used for buttons and links across your workspace.</FieldDescription>
      </Field>
      <div className="flex items-center gap-3">
        <Button type="submit">Save</Button>
        <p aria-live="polite" className="font-mono text-xs text-muted-foreground">
          {saved ? `Saved ${saved}` : null}
        </p>
      </div>
    </form>
  );
}
