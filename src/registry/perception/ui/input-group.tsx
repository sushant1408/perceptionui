"use client";

import { Field } from "@base-ui/react/field";
import { Input as BaseInput } from "@base-ui/react/input";
import type { ComponentProps, CSSProperties, KeyboardEvent, MouseEvent } from "react";
import { cn } from "@/registry/perception/lib/utils";
import { Button, type ButtonProps } from "@/registry/perception/ui/button";

const CONTROL = "[data-slot=input-group-control]";

/**
 * A field with text, icons or buttons inside its border. The group draws the border, the focus
 * ring and the invalid state; the input inside it draws nothing.
 */
function InputGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group"
      role="group"
      className={cn(
        "relative flex h-8 w-full min-w-0 items-center rounded-lg border border-input bg-transparent transition-[border-color,outline-color,box-shadow] duration-150 ease-out pointer-coarse:h-11",
        "not-has-[[data-slot=input-group-control]:disabled]:hover:border-foreground/25",
        // The ring sits on the group whenever the input inside it has keyboard focus.
        "outline-1 -outline-offset-1 outline-transparent has-[[data-slot=input-group-control]:focus-visible]:outline-ring has-[[data-slot=input-group-control]:focus-visible]:ring-2 has-[[data-slot=input-group-control]:focus-visible]:ring-ring/20",
        "has-[[data-slot=input-group-control][aria-invalid=true]]:border-destructive has-[[data-slot=input-group-control][data-invalid]]:border-destructive has-[[data-slot=input-group-control][aria-invalid=true]:focus-visible]:outline-destructive has-[[data-slot=input-group-control][aria-invalid=true]:focus-visible]:ring-destructive/20 has-[[data-slot=input-group-control][data-invalid]:focus-visible]:outline-destructive has-[[data-slot=input-group-control][data-invalid]:focus-visible]:ring-destructive/20",
        "has-[[data-slot=input-group-control]:disabled]:cursor-not-allowed has-[[data-slot=input-group-control]:disabled]:opacity-50",
        // Addons set the input's padding, wherever they sit in the markup: a text addon reads as part
        // of the value ("perceptionui.dev/" then the slug), so the input drops its own.
        "has-[>[data-align=inline-start]]:[--input-group-pl:0px] has-[>[data-align=inline-end]]:[--input-group-pr:0.25rem]",
        // With a textarea, the group grows and addons stack above or below it.
        "has-[textarea]:h-auto has-[textarea]:flex-col has-[textarea]:items-stretch",
        className,
      )}
      {...props}
    />
  );
}

const align = {
  "inline-start": "order-first h-full pl-2.5 has-[>svg]:pr-2",
  "inline-end": "order-last h-full pr-1 has-[>svg]:pr-2.5 has-[>svg]:pl-2",
  "block-start": "order-first w-full justify-between px-2.5 pt-2",
  "block-end": "order-last w-full justify-between px-2 pb-2 pl-2.5",
} as const;

export interface InputGroupAddonOwnProps {
  /**
   * Where the addon sits: before or after the input, or above or below a textarea.
   * @remarks `"inline-start" | "inline-end" | "block-start" | "block-end"`
   * @defaultValue "inline-start"
   */
  align?: keyof typeof align;
}

/** Text, an icon or buttons inside the group. Pressing anything but a button focuses the input. */
function InputGroupAddon({
  align: side = "inline-start",
  className,
  onMouseDown,
  ...props
}: InputGroupAddonOwnProps & ComponentProps<"div">) {
  // mousedown, not pointerdown: the browser moves focus on mousedown (touch included), so that is
  // the default to cancel before handing focus to the input.
  function focusControl(event: MouseEvent<HTMLDivElement>) {
    onMouseDown?.(event);
    if (event.defaultPrevented || (event.target as Element).closest("button, a, input, textarea, select")) return;
    event.preventDefault();
    event.currentTarget.closest("[data-slot=input-group]")?.querySelector<HTMLElement>(CONTROL)?.focus();
  }

  return (
    <div
      data-slot="input-group-addon"
      data-align={side}
      onMouseDown={focusControl}
      className={cn(
        "flex shrink-0 cursor-text items-center gap-1 text-muted-foreground select-none [&_svg:not([class*='size-'])]:size-4",
        align[side],
        className,
      )}
      {...props}
    />
  );
}

function InputGroupText({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="input-group-text"
      className={cn(
        "flex items-center gap-1.5 text-[length:var(--field-text,1rem)] pointer-fine:[--field-text:0.875rem] whitespace-nowrap text-muted-foreground [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

const controlBase =
  "min-w-0 flex-1 border-0 bg-transparent text-[length:var(--field-text,1rem)] pointer-fine:[--field-text:0.875rem] outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed [&::-webkit-search-cancel-button]:appearance-none";

function InputGroupInput({ className, ...props }: BaseInput.Props) {
  return (
    <BaseInput
      data-slot="input-group-control"
      className={(state) =>
        cn(
          controlBase,
          "h-full pl-[var(--input-group-pl,0.625rem)] pr-[var(--input-group-pr,0.625rem)]",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    />
  );
}

export interface InputGroupTextareaOwnProps {
  /**
   * How many lines it grows to before it scrolls.
   * @defaultValue 10
   */
  maxRows?: number;
  /**
   * Fades the text at an edge with more past it, once it scrolls. Needs the `perceptionui` utilities.
   * @defaultValue true
   */
  fade?: boolean;
}

/**
 * A textarea inside the group. Like Textarea, it grows with its text up to `maxRows` lines, fades
 * the text at an edge with more past it, and submits on Cmd+Enter. The group draws the border, so
 * the fade never touches it.
 */
function InputGroupTextarea({
  maxRows = 10,
  fade = true,
  className,
  style,
  onKeyDown,
  ...props
}: InputGroupTextareaOwnProps & ComponentProps<"textarea">) {
  function submitOnModEnter(event: KeyboardEvent<HTMLTextAreaElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  return (
    <Field.Control
      render={<textarea />}
      data-slot="input-group-control"
      // Field.Control types its events for an <input>; it renders the <textarea> above.
      onKeyDown={submitOnModEnter as unknown as Field.Control.Props["onKeyDown"]}
      style={{ "--max-rows": maxRows, ...style } as CSSProperties}
      className={cn(
        controlBase,
        "field-sizing-content min-h-16 max-h-[calc(var(--field-leading,1.5rem)*var(--max-rows)+1rem)] resize-none px-2.5 py-2 leading-[var(--field-leading,1.5rem)] pointer-fine:[--field-leading:1.25rem]",
        fade && "scroll-fade [--scroll-fade-size:var(--field-leading,1.5rem)]",
        className,
      )}
      {...(props as Field.Control.Props)}
    />
  );
}

const buttonSizes = {
  xs: "h-6 gap-1 rounded-[4px] px-2 pointer-coarse:h-8",
  "icon-xs": "size-6 rounded-[4px] p-0 pointer-coarse:size-8",
} as const;

export interface InputGroupButtonOwnProps {
  /**
   * 24px tall, or a 24px square for an icon. On touch screens both grow to 32px.
   * @remarks `"xs" | "icon-xs"`
   * @defaultValue "xs"
   */
  size?: keyof typeof buttonSizes;
}

/** A small button inside the group: copy, clear, reveal, send. A ghost Button unless you pick a variant. */
function InputGroupButton({
  size = "xs",
  variant = "ghost",
  className,
  ...props
}: InputGroupButtonOwnProps & Omit<ButtonProps, "size">) {
  return (
    <Button
      data-slot="input-group-button"
      variant={variant}
      size={size}
      className={(state) =>
        cn(buttonSizes[size], "text-[13px]", typeof className === "function" ? className(state) : className)
      }
      {...props}
    />
  );
}

export { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, InputGroupTextarea };
