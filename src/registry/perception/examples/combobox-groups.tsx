"use client";

import { Combobox, ComboboxCollection, ComboboxContent, ComboboxEmpty, ComboboxGroup, ComboboxInput, ComboboxItem, ComboboxLabel, ComboboxList, ComboboxSeparator } from "@/registry/perception/ui/combobox";
import { Field, FieldLabel } from "@/registry/perception/ui/field";

const groups = [
  { value: "Fruits", items: ["Apple", "Banana", "Blueberry", "Grapes"] },
  { value: "Vegetables", items: ["Broccoli", "Carrot", "Spinach"] },
  { value: "Grains", items: ["Barley", "Oats", "Quinoa", "Rice"] },
];

export default function ComboboxGroups() {
  return (
    <Field className="w-full max-w-56">
      <FieldLabel>Produce</FieldLabel>
      <Combobox items={groups} name="produce">
        <ComboboxInput placeholder="Search produce" />
        <ComboboxContent>
          <ComboboxEmpty>Nothing matches.</ComboboxEmpty>
          <ComboboxList>
            {(group: (typeof groups)[number], index: number) => (
              <ComboboxGroup key={group.value} items={group.items}>
                {index > 0 && <ComboboxSeparator />}
                <ComboboxLabel>{group.value}</ComboboxLabel>
                <ComboboxCollection>
                  {(item: string) => (
                    <ComboboxItem key={item} value={item}>
                      {item}
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
