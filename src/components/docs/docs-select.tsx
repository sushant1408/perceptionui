"use client";

import { Select } from "@base-ui/react/select";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/registry/perception/lib/utils";

/**
 * The docs' own select, in the Hairline look: the Customize panel's option pickers and the
 * install command's package manager. Named by a visible label (`labelId`) or by `label` alone.
 */
export function DocsSelect({
  label,
  labelId,
  value,
  options,
  onValueChange,
  className,
}: {
  label: string;
  labelId?: string;
  value: string;
  options: readonly string[];
  onValueChange: (value: string) => void;
  className?: string;
}) {
  return (
    <Select.Root
      items={options.map((option) => ({ value: option, label: option }))}
      value={value}
      onValueChange={(next) => next != null && onValueChange(String(next))}
    >
      <Select.Trigger
        aria-label={labelId ? undefined : label}
        aria-labelledby={labelId}
        className={cn(
          "flex h-8 w-full touch-manipulation items-center justify-between gap-2 rounded-lg border border-input bg-transparent px-2.5 text-base transition-[border-color,outline-color,box-shadow] duration-150 ease-out hover:border-foreground/25 outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20 data-popup-open:border-foreground/25 pointer-coarse:h-11 pointer-fine:text-[13px]",
          className,
        )}
      >
        <Select.Value />
        <Select.Icon className="text-muted-foreground">
          <ChevronsUpDown aria-hidden className="size-3.5" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-50 outline-none">
          <Select.Popup className="max-h-[var(--available-height)] min-w-[var(--anchor-width)] overflow-y-auto rounded-xl bg-popover p-1 text-popover-foreground shadow-[0_0_0_1px_var(--border),0_10px_30px_-10px_oklch(0_0_0/0.35)] transition-opacity duration-120 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0">
            {options.map((option) => (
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
  );
}
