"use client";

import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/registry/perception/ui/combobox";
import { Field, FieldLabel } from "@/registry/perception/ui/field";

const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro", "Gatsby", "SolidStart"];

export default function ComboboxClear() {
  return (
    <Field className="w-full max-w-56">
      <FieldLabel>Framework</FieldLabel>
      <Combobox items={frameworks} defaultValue="Remix" name="framework">
        <ComboboxInput placeholder="Select a framework" showClear />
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
