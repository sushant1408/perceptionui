import type { ComponentProps } from "react";
import { cn } from "@/registry/perception/lib/utils";

/** A label for a control outside a Field. Inside one, use FieldLabel: it wires itself up. */
function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "inline-flex items-center gap-2 text-sm leading-5 font-medium select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
