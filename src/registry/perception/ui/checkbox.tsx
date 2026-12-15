"use client";

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { Check, Minus } from "lucide-react";
import { cn } from "@/registry/perception/lib/utils";

/** A checkbox. Wrap it in a label with its text, so the whole row checks it. */
function Checkbox({ className, ...props }: BaseCheckbox.Root.Props) {
  return (
    <BaseCheckbox.Root
      data-slot="checkbox"
      className={(state) =>
        cn(
          "peer relative inline-flex size-[18px] shrink-0 touch-manipulation items-center justify-center rounded-[4px] border border-input bg-transparent text-primary-foreground transition-[background-color,border-color,outline-color,box-shadow] duration-150 ease-out",
          "not-data-disabled:not-data-checked:not-data-indeterminate:hover:border-foreground/25",
          "outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
          "data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary",
          "data-invalid:border-destructive aria-invalid:border-destructive data-invalid:focus-visible:outline-destructive data-invalid:focus-visible:ring-destructive/20 aria-invalid:focus-visible:outline-destructive aria-invalid:focus-visible:ring-destructive/20",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      <BaseCheckbox.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center"
        render={(indicatorProps, state) => (
          <span {...indicatorProps}>
            {state.indeterminate ? (
              <Minus aria-hidden strokeWidth={3} className="size-3.5" />
            ) : (
              <Check aria-hidden strokeWidth={3} className="size-3.5" />
            )}
          </span>
        )}
      />
    </BaseCheckbox.Root>
  );
}

/** Checkboxes that share one array value. Give it `allValues` and a `parent` Checkbox becomes "select all". */
function CheckboxGroup({ className, ...props }: BaseCheckboxGroup.Props) {
  return (
    <BaseCheckboxGroup
      data-slot="checkbox-group"
      className={(state) => cn("flex flex-col gap-3", typeof className === "function" ? className(state) : className)}
      {...props}
    />
  );
}

export { Checkbox, CheckboxGroup };
