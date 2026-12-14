"use client";

import { RotateCcw } from "lucide-react";
import { use, useId, useRef, useState } from "react";
import { cn } from "@/registry/perception/lib/utils";
import { Button } from "@/registry/perception/ui/button";
import { Slider, SliderLabel, SliderValue } from "@/registry/perception/ui/slider";
import { Switch } from "@/registry/perception/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/perception/ui/tooltip";
import { DocsSelect } from "../docs-select";
import { PreviewStage } from "../preview-stage";
import { controlsLoaders } from "./controls-index";
import { defaults } from "./defaults";
import type { Control, ControlsDef, ControlValue, ControlValues } from "./types";

const panels = new Map<string, Promise<ControlsDef>>();

/**
 * Loads a panel once. When it resolves, the promise is marked fulfilled, so later renders read it
 * synchronously instead of suspending.
 */
function loadPanel(name: string) {
  let panel = panels.get(name);
  if (!panel) {
    const load = controlsLoaders[name];
    if (!load) throw new Error(`No Customize controls named "${name}".`);
    const pending = load();
    // React's use() reads a promise marked this way without suspending.
    void pending.then((def) => Object.assign(pending, { status: "fulfilled", value: def }));
    panel = pending;
    panels.set(name, panel);
  }
  return panel;
}

// The server builds every page, so it loads every panel up front and renders each straight into
// the HTML. Browsers load only the panel a page shows.
if (typeof window === "undefined") for (const name of Object.keys(controlsLoaders)) void loadPanel(name);

/**
 * A live preview with a panel of controls beside it (under it on narrow screens). The panel's
 * code loads on its own. Like the examples, it has no Suspense boundary, so the server renders it
 * straight into the HTML instead of streaming it in later.
 */
export function CustomizableStage({ controls, replay = false }: { controls: string; replay?: boolean }) {
  return <CustomizeStage def={use(loadPanel(controls))} replay={replay} />;
}

/** The stage and its panel for one set of controls. */
export function CustomizeStage({ def, replay = false }: { def: ControlsDef; replay?: boolean }) {
  const initial = defaults(def);
  const [values, setValues] = useState<ControlValues>(initial);
  const dirty = def.controls.some((control) => values[control.prop] !== control.default);
  const set = (prop: string, value: ControlValue) => setValues((current) => ({ ...current, [prop]: value }));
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
  value: ControlValue;
  onChange: (value: ControlValue) => void;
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

  if (control.kind === "slider") {
    return (
      <Slider
        value={Number(value)}
        onValueChange={(next) => onChange(next as number)}
        min={control.min}
        max={control.max}
        step={control.step ?? 1}
        locale="en-US"
      >
        <div className="flex items-center justify-between text-[13px] text-muted-foreground">
          <SliderLabel className="text-[13px] font-normal">{control.label}</SliderLabel>
          <SliderValue className="tabular-nums" />
        </div>
      </Slider>
    );
  }

  return (
    <label className="flex min-h-8 cursor-pointer items-center justify-between gap-3 text-[13px] text-muted-foreground pointer-coarse:min-h-11">
      {control.label}
      <Switch checked={Boolean(value)} onCheckedChange={onChange} />
    </label>
  );
}
