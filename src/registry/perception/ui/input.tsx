"use client";

import { Input as BaseInput } from "@base-ui/react/input";
import { cn } from "@/registry/perception/lib/utils";

function Input({ className, ...props }: BaseInput.Props) {
  return (
    <BaseInput
      data-slot="input"
      className={(state) =>
        cn(
          // 32px with 14px text for a mouse; 44px with 16px text on touch, so iOS doesn't zoom.
          "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 text-base transition-[border-color] duration-150 ease-out pointer-coarse:h-11 pointer-fine:text-sm",
          "placeholder:text-muted-foreground enabled:not-aria-invalid:not-data-invalid:hover:border-foreground/25",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          "data-invalid:border-destructive aria-invalid:border-destructive",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "file:mr-3 file:h-full file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  );
}

export { Input };
