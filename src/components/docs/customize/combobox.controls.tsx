"use client";

import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/registry/perception/ui/combobox";
import { Field, FieldLabel } from "@/registry/perception/ui/field";
import type { ControlsDef } from "./types";

const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro", "Gatsby", "SolidStart"];

/** The Combobox demo with the panel's values applied. At defaults it renders exactly `combobox-demo.tsx`. */
export const comboboxControls: ControlsDef = {
  controls: [
    { kind: "toggle", prop: "showClear", label: "Clear button", default: false, code: [{ tag: "ComboboxInput" }] },
    { kind: "toggle", prop: "disabled", label: "Disabled", default: false, code: [{ tag: ["Field", "Combobox"] }] },
    { kind: "toggle", prop: "invalid", label: "Invalid", default: false, code: [{ tag: "Field" }] },
  ],
  render: (values) => (
    <Field
      disabled={values.disabled === true || undefined}
      invalid={values.invalid === true || undefined}
      className="w-full max-w-56"
    >
      <FieldLabel>Framework</FieldLabel>
      <Combobox items={frameworks} name="framework" disabled={values.disabled === true || undefined}>
        <ComboboxInput placeholder="Select a framework" showClear={values.showClear === true || undefined} />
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
  ),
};
