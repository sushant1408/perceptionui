"use client";

import { Switch } from "@base-ui/react/switch";
import { useId, useState } from "react";
import { DocsSelect } from "../docs-select";
import { PreviewStage } from "../preview-stage";
import { controlsIndex } from "./controls-index";
import { defaults } from "./defaults";
import type { Control, ControlValues } from "./types";

/** A live preview with a panel of controls beside it (under it on narrow screens). */
export function CustomizableStage({ controls: name, replay = false }: { controls: string; replay?: boolean }) {
  const def = controlsIndex[name];
  if (!def) throw new Error(`No Customize controls named "${name}".`);
  const initial = defaults(def);
  const [values, setValues] = useState<ControlValues>(initial);
  const dirty = def.controls.some((control) => values[control.prop] !== control.default);
  const set = (prop: string, value: string | boolean) => setValues((current) => ({ ...current, [prop]: value }));

  return (
    <div className="not-prose md:grid md:grid-cols-[minmax(0,1fr)_17rem]">
      <PreviewStage replay={replay}>{def.render(values)}</PreviewStage>
      <div className="flex flex-col gap-4 border-t border-border p-4 md:border-t-0 md:border-l">
        <div className="flex h-6 items-center justify-between">
          <p className="text-[13px] font-medium">Customize</p>
          {dirty && (
            <button
              type="button"
              onClick={() => setValues(initial)}
              className="relative touch-manipulation rounded-md px-1.5 text-[13px] text-muted-foreground transition-[color] duration-150 ease-out before:absolute before:-inset-2 hover:text-foreground"
            >
              Reset
            </button>
          )}
        </div>
        {def.controls.map((control) => (
          <ControlField key={control.prop} control={control} value={values[control.prop]} onChange={(v) => set(control.prop, v)} />
        ))}
      </div>
    </div>
  );
}

function ControlField({
  control,
  value,
  onChange,
}: {
  control: Control;
  value: string | boolean;
  onChange: (value: string | boolean) => void;
}) {
  const id = useId();

  if (control.kind === "select") {
    return (
      <div className="flex flex-col gap-2">
        <span id={id} className="text-[13px] text-muted-foreground">
          {control.label}
        </span>
        <DocsSelect label={control.label} labelId={id} value={String(value)} options={control.options} onValueChange={onChange} />
      </div>
    );
  }

  return (
    <label className="flex min-h-10 cursor-pointer items-center justify-between gap-3 text-[13px] text-muted-foreground">
      {control.label}
      <Switch.Root
        checked={Boolean(value)}
        onCheckedChange={onChange}
        className="relative inline-flex h-5 w-9 shrink-0 touch-manipulation items-center rounded-full bg-input p-0.5 transition-[background-color] duration-150 ease-out data-checked:bg-primary"
      >
        <Switch.Thumb className="block size-4 rounded-full bg-background shadow-[0_1px_2px_rgb(0_0_0/0.2)] transition-[translate] duration-150 ease-out data-checked:translate-x-4 motion-reduce:transition-none" />
      </Switch.Root>
    </label>
  );
}
