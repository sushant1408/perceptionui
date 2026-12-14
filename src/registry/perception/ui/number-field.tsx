"use client";

import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { MinusIcon, MoveHorizontalIcon, PlusIcon } from "lucide-react";
import { cn } from "@/registry/perception/lib/utils";

type ClassName<State> = string | ((state: State) => string | undefined) | undefined;

function merge<State>(base: string, className: ClassName<State>) {
  return (state: State) => cn(base, typeof className === "function" ? className(state) : className);
}

/**
 * A number with steppers. Arrow Up and Down step it, Shift steps by `largeStep`, and the value is
 * formatted with `Intl`: pin `locale` so the server and the browser show the same text.
 */
function NumberField({ className, ...props }: BaseNumberField.Root.Props) {
  return <BaseNumberField.Root data-slot="number-field" className={merge("flex flex-col gap-2", className)} {...props} />;
}


/** The field: decrement, the number, increment, joined in one border like an Input. */
function NumberFieldGroup({ className, ...props }: BaseNumberField.Group.Props) {
  return (
    <BaseNumberField.Group
      data-slot="number-field-group"
      className={merge(
        cn(
          "flex h-8 w-full min-w-0 items-center rounded-lg border border-input bg-transparent transition-[border-color] duration-150 ease-out pointer-coarse:h-11",
          "not-data-disabled:not-data-invalid:hover:border-foreground/25",
          "has-[[data-slot=number-field-input]:focus-visible]:outline-1 has-[[data-slot=number-field-input]:focus-visible]:-outline-offset-1 has-[[data-slot=number-field-input]:focus-visible]:outline-ring has-[[data-slot=number-field-input]:focus-visible]:ring-2 has-[[data-slot=number-field-input]:focus-visible]:ring-ring/20",
          "data-invalid:border-destructive data-invalid:has-[[data-slot=number-field-input]:focus-visible]:outline-destructive data-invalid:has-[[data-slot=number-field-input]:focus-visible]:ring-destructive/20 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        ),
        className,
      )}
      {...props}
    />
  );
}

/** The number itself, centered, with digits that hold their width as it changes. */
function NumberFieldInput({ className, ...props }: BaseNumberField.Input.Props) {
  return (
    <BaseNumberField.Input
      data-slot="number-field-input"
      className={merge(
        "h-full w-full min-w-0 flex-1 border-0 bg-transparent px-1 text-center text-[length:var(--field-text,1rem)] tabular-nums outline-none pointer-fine:[--field-text:0.875rem] disabled:cursor-not-allowed",
        className,
      )}
      {...props}
    />
  );
}

/** Inside the field's border, so its outer corners follow the field's (8px less the 1px border). */
const stepper = cn(
  "flex h-full w-8 shrink-0 touch-manipulation items-center justify-center text-muted-foreground transition-[background-color,color] duration-150 ease-out select-none pointer-coarse:w-11 [&_svg]:size-4",
  "hover:bg-accent hover:text-foreground active:bg-accent/70 data-disabled:pointer-events-none data-disabled:opacity-50",
);

/** Takes a step off. Disabled at `min`. */
function NumberFieldDecrement({ className, children, ...props }: BaseNumberField.Decrement.Props) {
  return (
    <BaseNumberField.Decrement
      data-slot="number-field-decrement"
      aria-label="Decrease"
      className={merge(cn(stepper, "rounded-l-[7px]"), className)}
      {...props}
    >
      {children ?? <MinusIcon aria-hidden />}
    </BaseNumberField.Decrement>
  );
}

/** Adds a step. Disabled at `max`. */
function NumberFieldIncrement({ className, children, ...props }: BaseNumberField.Increment.Props) {
  return (
    <BaseNumberField.Increment
      data-slot="number-field-increment"
      aria-label="Increase"
      className={merge(cn(stepper, "rounded-r-[7px]"), className)}
      {...props}
    >
      {children ?? <PlusIcon aria-hidden />}
    </BaseNumberField.Increment>
  );
}

/** Wrap the label in it, and dragging the label left or right changes the value. */
function NumberFieldScrubArea({ className, children, ...props }: BaseNumberField.ScrubArea.Props) {
  return (
    <BaseNumberField.ScrubArea
      data-slot="number-field-scrub-area"
      className={merge("w-fit cursor-ew-resize select-none [&_label]:cursor-ew-resize", className)}
      {...props}
    >
      {children}
      <BaseNumberField.ScrubAreaCursor className="drop-shadow-[0_1px_1px_oklch(0_0_0/0.5)]">
        <MoveHorizontalIcon aria-hidden className="size-5 text-foreground" />
      </BaseNumberField.ScrubAreaCursor>
    </BaseNumberField.ScrubArea>
  );
}

export { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput, NumberFieldScrubArea };
