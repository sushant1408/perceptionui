"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { Fieldset } from "@base-ui/react/fieldset";
import { Separator } from "@base-ui/react/separator";
import { CircleAlert } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/registry/perception/lib/utils";

/** Base UI parts take a className string or a function of their state; this resolves both before merging. */
type StateClassName<State> = string | ((state: State) => string | undefined) | undefined;
const merge =
  <State,>(base: string, className: StateClassName<State>) =>
  (state: State) =>
    cn(base, typeof className === "function" ? className(state) : className);

export interface FieldOwnProps {
  /**
   * `vertical` stacks the label, control and messages. `horizontal` puts the label and its
   * description beside the control, for settings rows, switches and checkboxes.
   * @remarks `"vertical" | "horizontal"`
   * @defaultValue "vertical"
   */
  orientation?: "vertical" | "horizontal";
}

/**
 * One form field: wires its label, control, description and error together and runs validation
 * (on submit, then on every change until the value is valid).
 */
function Field({ orientation = "vertical", className, ...props }: FieldOwnProps & BaseField.Root.Props) {
  return (
    <BaseField.Root
      data-slot="field"
      data-orientation={orientation}
      className={merge(
        orientation === "horizontal" ? "flex flex-row items-start justify-between gap-6" : "flex flex-col gap-2",
        className,
      )}
      {...props}
    />
  );
}

function FieldLabel({ className, ...props }: BaseField.Label.Props) {
  return (
    <BaseField.Label
      data-slot="field-label"
      className={merge(
        "inline-flex w-fit cursor-pointer items-center gap-2 text-sm leading-5 font-medium select-none data-disabled:cursor-not-allowed data-disabled:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

function FieldDescription({ className, ...props }: BaseField.Description.Props) {
  return (
    <BaseField.Description
      data-slot="field-description"
      className={merge("text-[13px] leading-5 text-pretty text-muted-foreground", className)}
      {...props}
    />
  );
}

/** The message for an invalid field. Pass `match` to show it only for one kind of problem. */
function FieldError({ className, ...props }: BaseField.Error.Props) {
  return (
    <BaseField.Error
      data-slot="field-error"
      className={merge("flex items-start gap-1.5 text-[13px] leading-5 text-destructive", className)}
      // Without children, Base UI fills in the message (a Form's errors, or the browser's), so the
      // icon wraps whatever it renders rather than replacing it.
      render={({ children: message, ...errorProps }) => (
        <div {...errorProps}>
          <CircleAlert aria-hidden className="mt-[3px] size-3.5 shrink-0" />
          <span>{message}</span>
        </div>
      )}
      {...props}
    />
  );
}

/** Holds a label and its description beside a control, in a horizontal Field. */
function FieldContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="field-content" className={cn("flex min-w-0 flex-col gap-0.5", className)} {...props} />;
}

/** One choice in a group (44px tall on touch, so the whole row is the tap target) of checkboxes or radios inside a Field. */
function FieldItem({ className, ...props }: BaseField.Item.Props) {
  return <BaseField.Item data-slot="field-item" className={merge("flex items-center gap-2 pointer-coarse:min-h-11 [&>[data-slot=field-label]]:self-stretch", className)} {...props} />;
}

/** Stacks several Fields with even spacing. */
function FieldGroup({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="field-group" className={cn("flex flex-col gap-5", className)} {...props} />;
}

/** A group of related Fields with a legend, announced together by screen readers. */
function FieldSet({ className, ...props }: Fieldset.Root.Props) {
  return <Fieldset.Root data-slot="field-set" className={merge("flex min-w-0 flex-col gap-5", className)} {...props} />;
}

function FieldLegend({ className, ...props }: Fieldset.Legend.Props) {
  return (
    <Fieldset.Legend
      data-slot="field-legend"
      className={merge("text-sm leading-5 font-medium data-disabled:text-muted-foreground", className)}
      {...props}
    />
  );
}

function FieldSeparator({ className, ...props }: Separator.Props) {
  return <Separator data-slot="field-separator" className={merge("h-px w-full shrink-0 bg-border", className)} {...props} />;
}

export {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldItem,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
};
