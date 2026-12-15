"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { Highlight } from "@/registry/perception/ui/highlight";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/perception/ui/input-group";

const components = [
  { name: "Accordion", description: "Sections that open one at a time or several at once." },
  { name: "Alert Dialog", description: "Asks to confirm a destructive action before it happens." },
  { name: "Autocomplete", description: "Suggests matches as you type, keeping what you typed." },
  { name: "Breadcrumb", description: "Shows where a page sits in the site's hierarchy." },
  { name: "Combobox", description: "Picks one value from a long list you can filter." },
  { name: "Context Menu", description: "Actions for what you right-click or long-press." },
  { name: "Date Picker", description: "Picks a date or a range from a calendar." },
  { name: "Dropdown Menu", description: "Actions behind a button, with checkbox and radio items." },
  { name: "Hover Card", description: "A preview of a link's content on hover or focus." },
  { name: "Navigation Menu", description: "Site navigation with rich dropdown panels." },
  { name: "Scroll Area", description: "A scrolling region with a thin, consistent scrollbar." },
  { name: "Tooltip", description: "A short label for an icon button or a truncated value." },
];

export default function HighlightSearch() {
  const [query, setQuery] = useState("menu");
  const terms = query.trim().split(/\s+/).filter(Boolean);
  const results = components.filter((component) =>
    terms.every((term) => `${component.name} ${component.description}`.toLowerCase().includes(term.toLowerCase())),
  );

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <InputGroup>
        <InputGroupAddon>
          <Search aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search components"
          aria-label="Search components"
          autoComplete="off"
          spellCheck={false}
        />
      </InputGroup>
      <ul className="flex flex-col" aria-live="polite">
        {results.map((component) => (
          <li key={component.name} className="flex flex-col gap-0.5 rounded-lg px-2 py-2">
            <Highlight text={component.name} query={terms} className="text-sm font-medium" />
            <Highlight text={component.description} query={terms} className="text-[13px] text-muted-foreground" />
          </li>
        ))}
        {results.length === 0 && <li className="px-2 py-6 text-center text-sm text-muted-foreground">No components match.</li>}
      </ul>
    </div>
  );
}
