"use client";

import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from "@/registry/perception/ui/number-field";
import type { ControlsDef } from "./types";

/** The Number Field demo with the panel's values applied. At defaults it renders exactly `number-field-demo.tsx`. */
export const numberFieldControls: ControlsDef = {
  controls: [
    { kind: "toggle", prop: "disabled", label: "Disabled", default: false, code: [{ tag: "Field" }] },
    { kind: "toggle", prop: "invalid", label: "Invalid", default: false, code: [{ tag: "Field" }] },
  ],
  render: (values) => (
    <Field
      disabled={values.disabled === true || undefined}
      invalid={values.invalid === true || undefined}
      className="w-full max-w-40"
    >
      <FieldLabel>Quantity</FieldLabel>
      <NumberField name="quantity" defaultValue={1} min={1} max={99} locale="en-US">
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
      <FieldDescription>Up to 99 per order.</FieldDescription>
    </Field>
  ),
};
