"use client";

import { Checkbox } from "@/registry/perception/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldItem, FieldLabel } from "@/registry/perception/ui/field";
import type { ControlsDef } from "./types";

/** The Checkbox demo with the panel's values applied. At defaults it renders exactly `checkbox-demo.tsx`. */
export const checkboxControls: ControlsDef = {
  controls: [
    { kind: "toggle", prop: "disabled", label: "Disabled", default: false, code: [{ tag: "Field" }] },
    { kind: "toggle", prop: "invalid", label: "Invalid", default: false, code: [{ tag: "Field" }] },
  ],
  render: (values) => {
    const disabled = values.disabled === true || undefined;
    const invalid = values.invalid === true || undefined;
    return (
      <FieldGroup className="w-full max-w-sm gap-4">
        <Field disabled={disabled} invalid={invalid}>
          <FieldItem>
            <FieldLabel>
              <Checkbox name="terms" />
              Accept terms and conditions
            </FieldLabel>
          </FieldItem>
        </Field>
        <Field disabled={disabled} invalid={invalid}>
          <FieldItem className="items-start">
            <Checkbox name="terms-described" defaultChecked className="mt-px" />
            <FieldContent>
              <FieldLabel>Accept terms and conditions</FieldLabel>
              <FieldDescription>By ticking this box, you agree to the terms and conditions.</FieldDescription>
            </FieldContent>
          </FieldItem>
        </Field>
        <Field disabled invalid={invalid}>
          <FieldItem>
            <FieldLabel>
              <Checkbox name="notifications-disabled" />
              Enable notifications
            </FieldLabel>
          </FieldItem>
        </Field>
        <Field disabled={disabled} invalid={invalid}>
          <FieldLabel className="w-full items-start gap-3 rounded-lg border border-input p-3 transition-[background-color,border-color] duration-150 ease-out has-data-checked:border-primary/60 has-data-checked:bg-primary/5">
            <Checkbox name="notifications" defaultChecked className="mt-px" />
            <span className="flex flex-col gap-0.5">
              Enable notifications
              <span className="text-[13px] font-normal text-muted-foreground">You can turn them off at any time.</span>
            </span>
          </FieldLabel>
        </Field>
      </FieldGroup>
    );
  },
};
