"use client";

import { Field, FieldItem, FieldLabel } from "@/registry/perception/ui/field";
import { Switch } from "@/registry/perception/ui/switch";
import { unless } from "./code";
import type { ControlsDef } from "./types";

/** The Switch demo with the panel's values applied. At defaults it renders exactly `switch-demo.tsx`. */
export const switchControls: ControlsDef = {
  controls: [
    { kind: "select", prop: "size", label: "Size", options: ["sm", "default"], default: "default", code: [{ tag: "Switch", value: unless("default") }] },
    { kind: "toggle", prop: "disabled", label: "Disabled", default: false, code: [{ tag: "Field" }] },
  ],
  render: (values) => (
    <Field disabled={values.disabled === true || undefined}>
      <FieldItem>
        <FieldLabel>
          <Switch name="airplane-mode" size={values.size === "sm" ? "sm" : undefined} />
          Airplane mode
        </FieldLabel>
      </FieldItem>
    </Field>
  ),
};
