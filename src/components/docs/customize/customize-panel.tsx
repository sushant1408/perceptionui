"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Switch } from "@base-ui/react/switch";
import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock";
import { useId, useState } from "react";
import { PreviewStage } from "../preview-stage";
import { controlsIndex } from "./controls-index";
import { defaults, snippet } from "./snippet";
import type { Control, ControlValues } from "./types";

/** A live preview with a panel of controls beside it (under it on narrow screens). */
export function CustomizableStage({ controls: name }: { controls: string }) {
  const def = controlsIndex[name];
  if (!def) throw new Error(`No Customize controls named "${name}".`);
  const initial = defaults(def);
  const [values, setValues] = useState<ControlValues>(initial);
  const dirty = def.controls.some((control) => values[control.prop] !== control.default);
  const set = (prop: string, value: string | boolean) => setValues((current) => ({ ...current, [prop]: value }));

  return (
    <div className="not-prose md:grid md:grid-cols-[minmax(0,1fr)_17rem]">
      <PreviewStage replay>
        {def.render(values)}
      </PreviewStage>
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
        <div className="[&_figure]:my-0 [&_pre]:text-[12.5px]">
          <DynamicCodeBlock lang="tsx" code={snippet(def, values)} />
        </div>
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

  if (control.kind === "segmented") {
    return (
      <div className="flex flex-col gap-2">
        <span id={id} className="text-[13px] text-muted-foreground">
          {control.label}
        </span>
        <RadioGroup
          aria-labelledby={id}
          value={value}
          onValueChange={(next) => onChange(String(next))}
          className={`grid rounded-lg bg-foreground/[0.06] p-0.5 ${
            // More than three options can't share one row in the narrow panel: two columns instead.
            control.options.length > 3 ? "grid-cols-2 gap-0.5" : "auto-cols-fr grid-flow-col"
          }`}
        >
          {control.options.map((option) => (
            <Radio.Root
              key={option}
              value={option}
              className="inline-flex h-8 touch-manipulation items-center justify-center rounded-[6px] text-[13px] text-muted-foreground transition-[background-color,color,box-shadow] duration-150 ease-out hover:text-foreground data-checked:bg-background data-checked:text-foreground data-checked:shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06)] dark:data-checked:bg-foreground/[0.12] dark:data-checked:shadow-none pointer-coarse:h-10"
            >
              {option}
            </Radio.Root>
          ))}
        </RadioGroup>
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
