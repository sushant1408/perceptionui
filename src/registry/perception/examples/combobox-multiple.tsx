"use client";

import { Combobox, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxContent, ComboboxEmpty, ComboboxItem, ComboboxList, ComboboxValue } from "@/registry/perception/ui/combobox";
import { Field, FieldLabel } from "@/registry/perception/ui/field";

const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro", "Gatsby", "SolidStart"];

export default function ComboboxMultiple() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel>Frameworks</FieldLabel>
      <Combobox items={frameworks} multiple defaultValue={["Next.js", "Astro"]} name="frameworks">
        <ComboboxChips>
          <ComboboxValue>
            {(values: string[]) =>
              values.map((value) => (
                <ComboboxChip key={value} aria-label={value}>
                  {value}
                </ComboboxChip>
              ))
            }
          </ComboboxValue>
          <ComboboxChipsInput placeholder="Add a framework" />
        </ComboboxChips>
        <ComboboxContent>
          <ComboboxEmpty>No frameworks found.</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
