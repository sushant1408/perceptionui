"use client";

import { Field, FieldLabel } from "@/registry/perception/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/perception/ui/select";
import { unless } from "./code";
import type { ControlsDef } from "./types";

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "blueberry", label: "Blueberry" },
  { value: "grapes", label: "Grapes" },
  { value: "pineapple", label: "Pineapple" },
];

/** The Select demo with the panel's values applied. At defaults it renders exactly `select-demo.tsx`. */
export const selectControls: ControlsDef = {
  controls: [
    { kind: "select", prop: "size", label: "Size", options: ["sm", "default"], default: "default", code: [{ tag: "SelectTrigger", value: unless("default") }] },
    { kind: "toggle", prop: "disabled", label: "Disabled", default: false, code: [{ tag: "Field" }] },
    { kind: "toggle", prop: "invalid", label: "Invalid", default: false, code: [{ tag: "Field" }] },
  ],
  render: (values) => (
    <Field
      name="fruit"
      disabled={values.disabled === true || undefined}
      invalid={values.invalid === true || undefined}
      className="w-full max-w-48"
    >
      <FieldLabel>Fruit</FieldLabel>
      <Select items={fruits}>
        <SelectTrigger size={values.size === "sm" ? "sm" : undefined} className="w-full">
          <SelectValue placeholder="Select a fruit" />
        </SelectTrigger>
        <SelectContent>
          {fruits.map((fruit) => (
            <SelectItem key={fruit.value} value={fruit.value}>
              {fruit.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  ),
};
