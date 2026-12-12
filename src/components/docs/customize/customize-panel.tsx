"use client";

import { Select } from "@base-ui/react/select";
import { Switch } from "@base-ui/react/switch";
import { Check, ChevronsUpDown } from "lucide-react";
import { useId, useState } from "react";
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
        <Select.Root
          items={control.options.map((option) => ({ value: option, label: option }))}
          value={String(value)}
          onValueChange={(next) => next != null && onChange(String(next))}
        >
          <Select.Trigger
            aria-labelledby={id}
            className="flex h-8 w-full touch-manipulation items-center justify-between gap-2 rounded-lg border border-input bg-transparent px-2.5 text-base transition-[border-color] duration-150 ease-out hover:border-foreground/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-popup-open:border-foreground/25 pointer-coarse:h-11 pointer-fine:text-[13px]"
          >
            <Select.Value />
            <Select.Icon className="text-muted-foreground">
              <ChevronsUpDown aria-hidden className="size-3.5" />
            </Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-50 outline-none">
              <Select.Popup className="max-h-[var(--available-height)] min-w-[var(--anchor-width)] overflow-y-auto rounded-xl bg-popover p-1 text-popover-foreground shadow-[0_0_0_1px_var(--border),0_10px_30px_-10px_oklch(0_0_0/0.35)] transition-opacity duration-120 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0">
                {control.options.map((option) => (
                  <Select.Item
                    key={option}
                    value={option}
                    className="grid cursor-default grid-cols-[1rem_1fr] items-center gap-2 rounded-lg py-1.5 pr-3 pl-2 text-[13px] outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground pointer-coarse:py-3 pointer-coarse:text-base"
                  >
                    <Select.ItemIndicator className="col-start-1">
                      <Check aria-hidden className="size-3.5" />
                    </Select.ItemIndicator>
                    <Select.ItemText className="col-start-2">{option}</Select.ItemText>
                  </Select.Item>
                ))}
              </Select.Popup>
            </Select.Positioner>
          </Select.Portal>
        </Select.Root>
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
