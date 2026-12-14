"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { cn } from "@/registry/perception/lib/utils";

export interface RadioGroupOwnProps {
  /**
   * Stack the options, or lay them out in a row that wraps. Arrow keys move the selection either way.
   * @remarks `"vertical" | "horizontal"`
   * @defaultValue "vertical"
   */
  orientation?: "vertical" | "horizontal";
}

/** One choice out of several. Render a FieldSet as the group, so its legend names it. */
function RadioGroup({ orientation = "vertical", className, ...props }: RadioGroupOwnProps & BaseRadioGroup.Props) {
  return (
    <BaseRadioGroup
      data-slot="radio-group"
      data-orientation={orientation}
      aria-orientation={orientation}
      className={(state) =>
        cn(
          "flex gap-3",
          orientation === "horizontal" &&
            "flex-wrap gap-x-6 [&>[data-slot=field-description]]:w-full [&>[data-slot=field-legend]]:w-full",
          typeof className === "function" ? className(state) : className,
          // Last, so the direction holds even when a FieldSet renders as the group and brings its own.
          orientation === "vertical" ? "flex-col" : "flex-row",
        )
      }
      {...props}
    />
  );
}

/** One option. Wrap it in a label with its text, so the whole row selects it. */
function RadioGroupItem({ className, ...props }: Radio.Root.Props) {
  return (
    <Radio.Root
      data-slot="radio-group-item"
      className={(state) =>
        cn(
          "peer relative inline-flex size-[18px] shrink-0 touch-manipulation items-center justify-center rounded-full border border-input bg-transparent transition-[background-color,border-color,outline-color,box-shadow] duration-150 ease-out",
          "not-data-disabled:not-data-checked:hover:border-foreground/25",
          "outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
          "data-checked:border-primary data-checked:bg-primary",
          "data-invalid:border-destructive aria-invalid:border-destructive data-invalid:focus-visible:outline-destructive data-invalid:focus-visible:ring-destructive/20 aria-invalid:focus-visible:outline-destructive aria-invalid:focus-visible:ring-destructive/20",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      <Radio.Indicator data-slot="radio-group-indicator" className="size-1.5 rounded-full bg-primary-foreground" />
    </Radio.Root>
  );
}

export { RadioGroup, RadioGroupItem };
