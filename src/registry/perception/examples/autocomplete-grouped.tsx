"use client";

import {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteLabel,
  AutocompleteList,
  AutocompleteSeparator,
} from "@/registry/perception/ui/autocomplete";
import { Field, FieldLabel } from "@/registry/perception/ui/field";

const groups = [
  { value: "Type", items: ["bug", "feature", "fix", "refactor"] },
  { value: "Area", items: ["components", "docs", "forms", "motion", "typography"] },
  { value: "Status", items: ["blocked", "in review", "ready", "shipped"] },
];

export default function AutocompleteGrouped() {
  return (
    <Field className="w-full max-w-64">
      <FieldLabel>Label</FieldLabel>
      <Autocomplete items={groups}>
        <AutocompleteInput placeholder="Search labels" />
        <AutocompleteContent>
          <AutocompleteEmpty>No labels match. Press Enter to use your own.</AutocompleteEmpty>
          <AutocompleteList>
            {(group: (typeof groups)[number], index: number) => (
              <AutocompleteGroup key={group.value} items={group.items}>
                {index > 0 && <AutocompleteSeparator />}
                <AutocompleteLabel>{group.value}</AutocompleteLabel>
                <AutocompleteCollection>
                  {(item: string) => (
                    <AutocompleteItem key={item} value={item}>
                      {item}
                    </AutocompleteItem>
                  )}
                </AutocompleteCollection>
              </AutocompleteGroup>
            )}
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
    </Field>
  );
}
