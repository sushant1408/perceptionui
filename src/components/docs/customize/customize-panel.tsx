"use client";

import { Switch } from "@base-ui/react/switch";
import { RotateCcw } from "lucide-react";
import { useId, useRef, useState } from "react";
import { cn } from "@/registry/perception/lib/utils";
import { Button } from "@/registry/perception/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/perception/ui/tooltip";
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
  const panel = useRef<HTMLDivElement>(null);

  return (
    <div className="not-prose md:grid md:grid-cols-[minmax(0,1fr)_17rem]">
      <PreviewStage replay={replay}>{def.render(values)}</PreviewStage>
      <div ref={panel} className="flex flex-col gap-2 border-t border-border p-4 md:border-t-0 md:border-l">
        <div className="mb-1 flex h-6 items-center justify-between">
          <p className="text-[13px] font-medium">Customize</p>
          {/* Always mounted, hidden while nothing has changed, so the header never shifts. */}
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Reset"
                  className={cn("text-muted-foreground hover:text-foreground", !dirty && "invisible")}
                  onClick={() => {
                    setValues(initial);
                    // The button hides once nothing differs, so keep focus in the panel.
                    panel.current?.querySelector<HTMLElement>("[role=combobox], [role=switch]")?.focus();
                  }}
                />
              }
            >
              <RotateCcw aria-hidden />
            </TooltipTrigger>
            <TooltipContent>Reset to defaults</TooltipContent>
          </Tooltip>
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
    <label className="flex min-h-8 cursor-pointer items-center justify-between gap-3 text-[13px] text-muted-foreground pointer-coarse:min-h-11">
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
