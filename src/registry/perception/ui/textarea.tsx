"use client";

import { Field } from "@base-ui/react/field";
import type { ComponentProps, CSSProperties, KeyboardEvent } from "react";
import { cn } from "@/registry/perception/lib/utils";

export interface TextareaOwnProps {
  /**
   * How many lines it grows to before it scrolls.
   * @defaultValue 10
   */
  maxRows?: number;
  /**
   * Fades the text at an edge with more past it, once it scrolls. Needs the `perceptionui`
   * utilities; browsers without scroll-driven animations show no fade.
   * @defaultValue true
   */
  fade?: boolean;
}

// The field look, on a box around the textarea: a mask fades everything it covers, so the border
// and focus ring sit outside the textarea that scrolls under the fade.
const box =
  "flex w-full min-w-0 rounded-lg border border-input bg-transparent has-[textarea:enabled:not([aria-invalid=true]):not([data-invalid])]:hover:border-foreground/25 " +
  "outline-1 -outline-offset-1 outline-transparent has-[textarea:focus-visible]:outline-ring has-[textarea:focus-visible]:ring-2 has-[textarea:focus-visible]:ring-ring/20 transition-[border-color,outline-color,box-shadow] duration-150 ease-out " +
  "has-[textarea[aria-invalid=true]]:border-destructive has-[textarea[data-invalid]]:border-destructive has-[textarea[aria-invalid=true]:focus-visible]:outline-destructive has-[textarea[aria-invalid=true]:focus-visible]:ring-destructive/20 has-[textarea[data-invalid]:focus-visible]:outline-destructive has-[textarea[data-invalid]:focus-visible]:ring-destructive/20 " +
  "has-[textarea:disabled]:cursor-not-allowed has-[textarea:disabled]:opacity-50";

/**
 * A multi-line text field that grows with its content up to `maxRows` lines, then scrolls, with the
 * text fading at an edge that has more past it. Inside a Field it is wired to the label, description
 * and validation; anywhere else it is a plain textarea. Cmd+Enter (Ctrl+Enter off Apple platforms)
 * submits the form it sits in, because plain Enter adds a line. `className` goes to the textarea.
 */
function Textarea({ maxRows = 10, fade = true, className, style, onKeyDown, ...props }: TextareaOwnProps & ComponentProps<"textarea">) {
  function submitOnModEnter(event: KeyboardEvent<HTMLTextAreaElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  return (
    <div data-slot="textarea-wrapper" className={box}>
      <Field.Control
        render={<textarea />}
        data-slot="textarea"
        // Field.Control types its events for an <input>; it renders the <textarea> above.
        onKeyDown={submitOnModEnter as unknown as Field.Control.Props["onKeyDown"]}
        style={{ "--max-rows": maxRows, ...style } as CSSProperties}
        className={cn(
          // 14px with a mouse, 16px on touch so iOS doesn't zoom. 64px tall with the box's border.
          "field-sizing-content min-h-[3.875rem] max-h-[calc(var(--field-leading,1.5rem)*var(--max-rows)+0.75rem)] w-full min-w-0 resize-none rounded-[inherit] bg-transparent px-2.5 py-1.5 outline-none disabled:cursor-not-allowed",
          "text-[length:var(--field-text,1rem)] pointer-fine:[--field-text:0.875rem] leading-[var(--field-leading,1.5rem)] pointer-fine:[--field-leading:1.25rem] placeholder:text-muted-foreground",
          // One line of fade, so text near an edge dims rather than hides.
          fade && "scroll-fade [--scroll-fade-size:var(--field-leading,1.5rem)]",
          className,
        )}
        {...(props as Field.Control.Props)}
      />
    </div>
  );
}

export { Textarea };
