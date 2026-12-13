"use client";

import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/registry/perception/ui/combobox";
import { Field, FieldError, FieldLabel } from "@/registry/perception/ui/field";

const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro", "Gatsby", "SolidStart"];

export default function ComboboxInvalid() {
  return (
    <Field invalid className="w-full max-w-56">
      <FieldLabel>Framework</FieldLabel>
      <Combobox items={frameworks} name="framework">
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
      <FieldError match>Pick the framework this project deploys with.</FieldError>
    </Field>
  );
}
