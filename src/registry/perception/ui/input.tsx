"use client";

import { Input as BaseInput } from "@base-ui/react/input";
import { cn } from "@/registry/perception/lib/utils";

function Input({ className, ...props }: BaseInput.Props) {
  return (
    <BaseInput
      data-slot="input"
      className={(state) =>
        cn(
          // 32px with 14px text for a mouse; 44px with 16px text on touch, so iOS doesn't zoom. The size is a
          // variable, so a className text size replaces it on every pointer.
          "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 text-[length:var(--field-text,1rem)] pointer-fine:[--field-text:0.875rem] transition-[border-color,outline-color,box-shadow] duration-150 ease-out pointer-coarse:h-11",
          "placeholder:text-muted-foreground enabled:not-aria-invalid:not-data-invalid:hover:border-foreground/25",
          // type="search": the browser's clear button can't be styled, so it's hidden; add an InputGroupButton instead.
          "[&::-webkit-search-cancel-button]:appearance-none",
          "outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
          "data-invalid:border-destructive aria-invalid:border-destructive data-invalid:focus-visible:outline-destructive data-invalid:focus-visible:ring-destructive/20 aria-invalid:focus-visible:outline-destructive aria-invalid:focus-visible:ring-destructive/20",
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
