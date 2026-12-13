"use client";

import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/registry/perception/ui/combobox";
import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";

const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro", "Gatsby", "SolidStart"];

export default function ComboboxAutoHighlight() {
  return (
    <Field className="w-full max-w-56">
      <FieldLabel>Framework</FieldLabel>
      <Combobox items={frameworks} name="framework" autoHighlight>
        <ComboboxInput placeholder="Select a framework" />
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
      <FieldDescription>The first match is highlighted as you type, so Enter picks it.</FieldDescription>
    </Field>
  );
}
