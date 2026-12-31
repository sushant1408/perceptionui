"use client";

import { lazy, Suspense, useId } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/perception/ui/popover";
import { useThemeHex } from "./theme-hex";

// The picker brings a color library, so it loads when someone reaches for it, not with every page.
const loadColorPanel = () => import("./color-panel");
const ColorPanel = lazy(loadColorPanel);

/** A color setting: a button with a swatch and its hex, opening the color picker. `initial` is the theme color it can go back to, if it has one. */
export function ColorField({
  label,
  value,
  initial,
  onChange,
}: {
  label: string;
  value: string;
  initial?: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const hex = useThemeHex(value);
  return (
    <div className="flex flex-col gap-2">
      <span id={`${id}-label`} className="text-[13px] text-muted-foreground">
        {label}
      </span>
      <Popover>
        <PopoverTrigger
          data-slot="color-field"
          aria-labelledby={`${id}-label ${id}-value`}
          onPointerEnter={loadColorPanel}
          onFocus={loadColorPanel}
          className="flex h-8 w-full touch-manipulation items-center gap-2 rounded-lg border border-input bg-transparent px-2 text-base outline-1 -outline-offset-1 outline-transparent transition-[border-color,outline-color,box-shadow] duration-150 ease-out hover:border-foreground/25 focus-visible:ring-2 focus-visible:ring-ring/20 focus-visible:outline-ring data-popup-open:border-foreground/25 pointer-coarse:h-11 pointer-fine:text-[13px]"
        >
          <span
            aria-hidden
            className="size-4 shrink-0 rounded-sm shadow-[inset_0_0_0_1px_oklch(0_0_0/0.1)] dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.1)]"
            style={{ background: value }}
          />
          <span id={`${id}-value`} className="truncate font-mono text-[0.92em]">
            {hex}
          </span>
        </PopoverTrigger>
        <PopoverContent aria-label={label} align="start" className="w-auto p-3">
          {/* Holds the picker's size while it loads, so the popup never jumps. */}
          <Suspense fallback={<div className="h-71 w-66" />}>
            {hex ? <ColorPanel hex={hex} untouched={value === initial} onChange={onChange} onReset={initial === undefined ? undefined : () => onChange(initial)} /> : null}
          </Suspense>
        </PopoverContent>
      </Popover>
    </div>
  );
}
