"use client";

import { ArrowDown, ArrowUp, Copy, Lock, LockOpen, Plus, Trash2 } from "lucide-react";
import { type ReactNode, useRef } from "react";
import { ColorField } from "@/components/docs/customize/color-field";
import { newPool } from "@/lib/gradient/ideas";
import { clampTo, type GradientType, LIMITS, MAX_POOLS, THEME_BACKGROUND, TYPES } from "@/lib/gradient/model";
import { cn } from "@/registry/perception/lib/utils";
import { Button } from "@/registry/perception/ui/button";
import { Slider, SliderLabel, SliderValue } from "@/registry/perception/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/registry/perception/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/perception/ui/tooltip";
import type { EditedPool, GradientEditor } from "./use-gradient-editor";

/** An icon button that says what it does when pointed at or focused. */
export function Tool({ label, disabled, pressed, onClick, children }: { label: string; disabled?: boolean; pressed?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={label}
            aria-pressed={pressed}
            disabled={disabled}
            // Stays focusable while it has nothing to do, so undoing to the start doesn't drop the keyboard's place.
            focusableWhenDisabled
            onClick={onClick}
            className="text-muted-foreground hover:text-foreground aria-pressed:bg-accent aria-pressed:text-foreground pointer-coarse:size-11"
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

function Range({ name, label, value, step = 1, unit, onChange }: { name: keyof typeof LIMITS; label: string; value: number; step?: number; unit?: "%" | "°"; onChange: (value: number) => void }) {
  const [min, max] = LIMITS[name];
  return (
    <Slider value={value} onValueChange={(next) => onChange(next as number)} min={min} max={max} step={step} locale="en-US" className="gap-1">
      <div className="flex items-center justify-between text-[13px] text-muted-foreground">
        <SliderLabel className="text-[13px] font-normal">{label}</SliderLabel>
        <SliderValue className="text-[13px] tabular-nums">{unit ? (_, values) => `${Math.round(values[0])}${unit}` : undefined}</SliderValue>
      </div>
    </Slider>
  );
}

/** What each type is called wherever it can be picked. */
export const TYPE_NAMES: Record<GradientType, string> = { mesh: "Mesh", linear: "Linear", radial: "Radial", conic: "Conic" };

const heading = "text-[13px] font-medium";

/** The settings: the colors in order, the chosen one's own, then what the whole gradient shares. */
export function GradientPanel({ editor, className }: { editor: GradientEditor; className?: string }) {
  const { gradient, selected, select, locked, set, add } = editor;
  const addButton = useRef<HTMLButtonElement>(null);
  const isMesh = gradient.type === "mesh";
  const full = gradient.pools.length >= MAX_POOLS;

  return (
    <div data-slot="gradient-panel" className={cn("flex flex-col rounded-2xl bg-card shadow-[inset_0_0_0_1px_var(--border)]", className)}>
      <section aria-labelledby="gradient-type" className="flex flex-col gap-3 p-4">
        <h2 id="gradient-type" className={heading}>
          Type
        </h2>
        <ToggleGroup
          aria-labelledby="gradient-type"
          variant="outline"
          size="sm"
          spacing={0}
          className="w-full *:grow"
          value={[gradient.type]}
          // Pressing the one that's on would leave none, so it stays.
          onValueChange={([type]) => type && set({ type: type as GradientType })}
        >
          {TYPES.map((type) => (
            <ToggleGroupItem key={type} value={type}>
              {TYPE_NAMES[type]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </section>

      <section aria-labelledby="gradient-colors" className="flex flex-col gap-3 border-t border-border p-4">
        <h2 id="gradient-colors" className={heading}>
          Colors
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          {gradient.pools.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Color ${index + 1}${locked.has(item.id) ? ", locked" : ""}`}
              aria-pressed={item.id === selected?.id}
              onClick={() => select(item.id)}
              className="relative flex size-7 touch-manipulation items-center justify-center rounded-lg shadow-[inset_0_0_0_1px_oklch(0_0_0/0.15)] outline-2 outline-offset-2 outline-transparent transition-[outline-color,scale] duration-150 ease-out active:scale-[0.94] aria-pressed:outline-foreground focus-visible:outline-ring pointer-coarse:size-11 dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.15)]"
              style={{ background: item.color }}
            >
              {locked.has(item.id) && <Lock aria-hidden className="size-3 text-white drop-shadow-[0_0_1.5px_oklch(0_0_0/0.9)]" />}
            </button>
          ))}
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  ref={addButton}
                  variant="outline"
                  size="icon-sm"
                  aria-label="Add a color"
                  disabled={full}
                  focusableWhenDisabled
                  className="border-dashed text-muted-foreground hover:text-foreground pointer-coarse:size-11"
                  onClick={() => add(newPool(gradient.pools))}
                />
              }
            >
              <Plus aria-hidden />
            </TooltipTrigger>
            <TooltipContent>{full ? "That's as many as one gradient takes" : "Add a color"}</TooltipContent>
          </Tooltip>
        </div>
      </section>

      {/* With the last color gone its settings go too, so the keyboard moves to where the next one is added. */}
      {selected && <ColorSettings editor={editor} selected={selected} onEmptied={() => addButton.current?.focus()} />}

      <section aria-labelledby="gradient-whole" className="flex flex-col gap-3 border-t border-border p-4">
        <h2 id="gradient-whole" className={heading}>
          Whole gradient
        </h2>
        {gradient.type !== "mesh" && gradient.type !== "radial" && <Range name="angle" label={gradient.type === "conic" ? "Starts at" : "Angle"} unit="°" value={gradient.angle} onChange={(angle) => set({ angle }, "angle")} />}
        {(gradient.type === "radial" || gradient.type === "conic") && (
          <div className="grid grid-cols-2 gap-x-5">
            <Range name="centerX" label="Center across" unit="%" value={gradient.centerX} onChange={(centerX) => set({ centerX }, "centerX")} />
            <Range name="centerY" label="Center down" unit="%" value={gradient.centerY} onChange={(centerY) => set({ centerY }, "centerY")} />
          </div>
        )}
        {isMesh && (
          <>
            <ColorField label="Background" value={gradient.backgroundColor} initial={THEME_BACKGROUND} onChange={(backgroundColor) => set({ backgroundColor }, "background")} />
            <Range name="softness" label="Softness" step={0.05} value={gradient.softness} onChange={(softness) => set({ softness }, "softness")} />
          </>
        )}
        <div className="grid grid-cols-2 gap-x-5">
          <Range name="grain" label="Grain" step={0.05} value={gradient.grain} onChange={(grain) => set({ grain }, "grain")} />
          <Range name="grainSize" label="Grain size" step={0.25} value={gradient.grainSize} onChange={(grainSize) => set({ grainSize }, "grainSize")} />
        </div>
      </section>
    </div>
  );
}

/** The chosen color's own settings. */
function ColorSettings({ editor, selected, onEmptied }: { editor: GradientEditor; selected: EditedPool; onEmptied: () => void }) {
  const { gradient, locked, toggleLock, setPool, add, remove, move } = editor;
  const at = gradient.pools.findIndex((pool) => pool.id === selected.id);
  const isMesh = gradient.type === "mesh";
  const isLocked = locked.has(selected.id);
  const full = gradient.pools.length >= MAX_POOLS;
  const pool = (part: Parameters<typeof setPool>[1]) => setPool(selected.id, part, `${Object.keys(part)[0]}-${selected.id}`);

  return (
    <section aria-label={`Color ${at + 1}`} className="flex flex-col gap-3 border-t border-border p-4">
      <ColorField label={`Color ${at + 1}`} value={selected.color} onChange={(color) => pool({ color })} />
      {isMesh ? (
        <>
          <div className="grid grid-cols-2 gap-x-5 gap-y-3">
            <Range name="x" label="Across" unit="%" value={selected.x} onChange={(x) => pool({ x })} />
            <Range name="y" label="Down" unit="%" value={selected.y} onChange={(y) => pool({ y })} />
            <Range name="width" label="Width" unit="%" value={selected.width} onChange={(width) => pool({ width })} />
            <Range name="height" label="Height" unit="%" value={selected.height} onChange={(height) => pool({ height })} />
          </div>
          <Range name="strength" label="Strength" unit="%" value={selected.strength} onChange={(strength) => pool({ strength })} />
        </>
      ) : (
        <Range name="stop" label="Position" unit="%" value={selected.stop} onChange={(stop) => pool({ stop })} />
      )}
      <div className="-mx-1.5 -mb-1.5 flex items-center justify-between">
        <Tool label={isLocked ? "Unlock this color" : "Lock it, so shuffling leaves it alone"} pressed={isLocked} onClick={() => toggleLock(selected.id)}>
          {isLocked ? <Lock aria-hidden /> : <LockOpen aria-hidden />}
        </Tool>
        {isMesh && (
          <>
            <Tool label="Bring forward" disabled={at === gradient.pools.length - 1} onClick={() => move(selected.id, 1)}>
              <ArrowUp aria-hidden />
            </Tool>
            <Tool label="Send backward" disabled={at === 0} onClick={() => move(selected.id, -1)}>
              <ArrowDown aria-hidden />
            </Tool>
          </>
        )}
        <Tool
          label="Duplicate"
          disabled={full}
          onClick={() => {
            const { color, x, y, width, height, strength, stop } = selected;
            add({ color, stop: clampTo("stop", stop > 50 ? stop - 10 : stop + 10), width, height, strength, x: clampTo("x", x > 50 ? x - 12 : x + 12), y: clampTo("y", y > 50 ? y - 12 : y + 12) });
          }}
        >
          <Copy aria-hidden />
        </Tool>
        <Tool label="Remove" onClick={() => remove(selected.id) === undefined && onEmptied()}>
          <Trash2 aria-hidden />
        </Tool>
      </div>
    </section>
  );
}
