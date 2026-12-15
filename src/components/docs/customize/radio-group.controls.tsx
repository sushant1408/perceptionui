"use client";

import { Field, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@/registry/perception/ui/field";
import { RadioGroup, RadioGroupItem } from "@/registry/perception/ui/radio-group";
import { unless } from "./code";
import type { ControlsDef } from "./types";

/** The RadioGroup demo with the panel's values applied. At defaults it renders exactly `radio-group-demo.tsx`. */
export const radioGroupControls: ControlsDef = {
  controls: [
    { kind: "select", prop: "orientation", label: "Orientation", options: ["vertical", "horizontal"], default: "vertical", code: [{ tag: "RadioGroup", value: unless("vertical") }] },
    { kind: "toggle", prop: "disabled", label: "Disabled", default: false, code: [{ tag: "Field" }] },
  ],
  render: (values) => (
    <Field name="density" disabled={values.disabled === true || undefined}>
      <FieldSet
        render={
          <RadioGroup
            defaultValue="comfortable"
            orientation={values.orientation === "horizontal" ? "horizontal" : undefined}
          />
        }
      >
        <FieldLegend>Density</FieldLegend>
        <FieldItem>
          <FieldLabel className="font-normal">
            <RadioGroupItem value="default" />
            Default
          </FieldLabel>
        </FieldItem>
        <FieldItem>
          <FieldLabel className="font-normal">
            <RadioGroupItem value="comfortable" />
            Comfortable
          </FieldLabel>
        </FieldItem>
        <FieldItem>
          <FieldLabel className="font-normal">
            <RadioGroupItem value="compact" />
            Compact
          </FieldLabel>
        </FieldItem>
      </FieldSet>
    </Field>
  ),
};
