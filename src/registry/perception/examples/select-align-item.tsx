"use client";

import { useState } from "react";
import { Field, FieldContent, FieldDescription, FieldItem, FieldLabel } from "@/registry/perception/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/perception/ui/select";
import { Switch } from "@/registry/perception/ui/switch";

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "blueberry", label: "Blueberry" },
  { value: "grapes", label: "Grapes" },
  { value: "pineapple", label: "Pineapple" },
];

export default function SelectAlignItem() {
  const [alignItem, setAlignItem] = useState(true);

  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Field>
        <FieldItem>
          <FieldLabel>
            <Switch checked={alignItem} onCheckedChange={setAlignItem} />
            Align item with trigger
          </FieldLabel>
        </FieldItem>
        <FieldDescription>On, the list opens over the field with the chosen fruit on it. Off, it opens below.</FieldDescription>
      </Field>
      <Field name="fruit">
        <FieldContent>
          <FieldLabel>Fruit</FieldLabel>
        </FieldContent>
        <Select items={fruits} defaultValue="banana">
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={alignItem}>
            {fruits.map((fruit) => (
              <SelectItem key={fruit.value} value={fruit.value}>
                {fruit.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
    </div>
  );
}
