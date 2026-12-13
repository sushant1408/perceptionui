"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
} from "@/registry/perception/ui/autocomplete";
import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { Spinner } from "@/registry/perception/ui/spinner";

const components = [
  "Autocomplete",
  "Badge",
  "Button",
  "Button Group",
  "Checkbox",
  "Combobox",
  "Dialog",
  "Dropdown Menu",
  "Field",
  "Input",
  "Input Group",
  "Input OTP",
  "Kbd",
  "Label",
  "Number Field",
  "Popover",
  "Radio Group",
  "Select",
  "Slider",
  "Spinner",
  "Switch",
  "Textarea",
  "Toggle",
  "Toggle Group",
  "Tooltip",
];

/** Stands in for a request to a search endpoint. */
function search(query: string) {
  return new Promise<string[]>((resolve) =>
    setTimeout(() => resolve(components.filter((name) => name.toLowerCase().includes(query.toLowerCase()))), 300),
  );
}

export default function AutocompleteAsync() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<string[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setSearching(false);
      return;
    }
    let current = true;
    setSearching(true);
    search(trimmed).then((found) => {
      if (!current) return;
      setResults(found);
      setSearching(false);
    });
    return () => {
      current = false;
    };
  }, [query]);

  const status = searching
    ? "Searching..."
    : query.trim()
      ? results.length === 0
        ? `No components match "${query.trim()}".`
        : `${results.length} result${results.length === 1 ? "" : "s"}`
      : null;

  return (
    <Field className="w-full max-w-64">
      <FieldLabel>Component</FieldLabel>
      <Autocomplete items={results} value={query} onValueChange={setQuery} filter={null}>
        <AutocompleteInput placeholder="Search components">{searching ? <Spinner /> : <Search aria-hidden />}</AutocompleteInput>
        <AutocompleteContent hidden={!status} aria-busy={searching || undefined}>
          <AutocompleteStatus>{status}</AutocompleteStatus>
          <AutocompleteList>
            {(name: string) => (
              <AutocompleteItem key={name} value={name}>
                {name}
              </AutocompleteItem>
            )}
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
      <FieldDescription>Results arrive from a search a moment after you type.</FieldDescription>
    </Field>
  );
}
