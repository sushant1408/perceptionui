"use client";

import { Field } from "@base-ui/react/field";
import type { ComponentProps, KeyboardEvent } from "react";
import { cn } from "@/registry/perception/lib/utils";

/**
 * A multi-line text field that grows with its content. Inside a Field it is wired to the label,
 * description and validation; anywhere else it is a plain textarea. Cmd+Enter (Ctrl+Enter off Apple
 * platforms) submits the form it sits in, because plain Enter adds a line.
 */
function Textarea({ className, onKeyDown, ...props }: ComponentProps<"textarea">) {
  function submitOnModEnter(event: KeyboardEvent<HTMLTextAreaElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  return (
    <Field.Control
      render={<textarea />}
      data-slot="textarea"
      onKeyDown={submitOnModEnter as unknown as Field.Control.Props["onKeyDown"]}
      className={cn(
        // 14px with a mouse, 16px on touch so iOS doesn't zoom. Grows with its text up to 15rem.
        "field-sizing-content min-h-16 max-h-60 w-full min-w-0 resize-none rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-[length:var(--field-text,1rem)] pointer-fine:[--field-text:0.875rem] leading-[var(--field-leading,1.5rem)] pointer-fine:[--field-leading:1.25rem] transition-[border-color,outline-color,box-shadow] duration-150 ease-out",
        "placeholder:text-muted-foreground enabled:not-aria-invalid:not-data-invalid:hover:border-foreground/25",
        "outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
        "data-invalid:border-destructive aria-invalid:border-destructive data-invalid:focus-visible:outline-destructive data-invalid:focus-visible:ring-destructive/20 aria-invalid:focus-visible:outline-destructive aria-invalid:focus-visible:ring-destructive/20",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...(props as Field.Control.Props)}
    />
  );
}

export { Textarea };
