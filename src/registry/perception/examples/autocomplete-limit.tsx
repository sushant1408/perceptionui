"use client";

import { useState } from "react";
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
} from "@/registry/perception/ui/autocomplete";
import { Field, FieldLabel } from "@/registry/perception/ui/field";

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

const limit = 8;

export default function AutocompleteLimit() {
  const [value, setValue] = useState("");
  const query = value.trim().toLowerCase();
  const matches = query ? tags.filter((tag) => tag.toLowerCase().includes(query)).length : tags.length;
  const hidden = Math.max(0, matches - limit);

  return (
    <Field className="w-full max-w-64">
      <FieldLabel>Tag</FieldLabel>
      <Autocomplete items={tags} value={value} onValueChange={setValue} limit={limit}>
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
          <AutocompleteStatus>{hidden > 0 ? `${hidden} more. Keep typing to narrow them down.` : null}</AutocompleteStatus>
        </AutocompleteContent>
      </Autocomplete>
    </Field>
  );
}
