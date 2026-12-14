"use client";

import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/registry/perception/ui/combobox";
import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";

const countries = ["Argentina", "Australia", "Brazil", "Canada", "France", "Germany", "India", "Japan", "Kenya", "Mexico", "Norway", "Spain"];

export default function FieldCombobox() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Country</FieldLabel>
      <Combobox items={countries} name="country">
        <ComboboxInput placeholder="Search countries" />
        <ComboboxContent>
          <ComboboxEmpty>No countries found.</ComboboxEmpty>
          <ComboboxList>
            {(country: string) => (
              <ComboboxItem key={country} value={country}>
                {country}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <FieldDescription>Where your company is registered.</FieldDescription>
    </Field>
  );
}
