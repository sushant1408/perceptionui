"use client";

import { Autocomplete, AutocompleteContent, AutocompleteEmpty, AutocompleteInput, AutocompleteItem, AutocompleteList } from "@/registry/perception/ui/autocomplete";
import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";

const tags = [
  "accessibility",
  "animation",
  "api",
  "build",
  "bug",
  "components",
  "dark mode",
  "deploy",
  "design",
  "docs",
  "feature",
  "fix",
  "forms",
  "motion",
  "performance",
  "refactor",
  "release",
  "security",
  "testing",
  "typography",
];

export default function AutocompleteAutoHighlight() {
  return (
    <Field className="w-full max-w-64">
      <FieldLabel>Tag</FieldLabel>
      <Autocomplete items={tags} autoHighlight>
        <AutocompleteInput placeholder="Search tags" />
        <AutocompleteContent>
          <AutocompleteEmpty>No tags match. Press Enter to use your own.</AutocompleteEmpty>
          <AutocompleteList>
            {(tag: string) => (
              <AutocompleteItem key={tag} value={tag}>
                {tag}
              </AutocompleteItem>
            )}
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
      <FieldDescription>The first suggestion is highlighted as you type, so Enter takes it.</FieldDescription>
    </Field>
  );
}
