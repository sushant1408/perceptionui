"use client";

import { Folder } from "lucide-react";
import { useState } from "react";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/registry/perception/ui/command";

const projects = [
  { value: "web", name: "northwind-web", about: "The storefront, built with Next.js.", updated: "2 hours ago" },
  { value: "api", name: "northwind-api", about: "Orders, payments and stock, behind one REST API.", updated: "Yesterday" },
  { value: "mobile", name: "northwind-mobile", about: "The shopping app for iOS and Android.", updated: "3 days ago" },
  { value: "docs", name: "northwind-docs", about: "Guides for partners who sell through Northwind.", updated: "Last week" },
  { value: "design", name: "northwind-design", about: "Tokens, icons and the component library.", updated: "Last month" },
];

export default function CommandPreview() {
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const project = projects.find((item) => item.value === highlighted);

  return (
    <Command className="max-w-xl" onHighlightChange={setHighlighted}>
      <CommandInput placeholder="Search Northwind projects..." />
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] border-t border-border">
        <CommandList className="border-e border-border">
          <CommandEmpty>No project matches that.</CommandEmpty>
          {projects.map((item) => (
            <CommandItem key={item.value} value={item.value} keywords={[item.name, item.about]}>
              <Folder aria-hidden /> {item.name}
            </CommandItem>
          ))}
        </CommandList>
        <div aria-hidden className="flex flex-col gap-1.5 p-4 text-sm">
          {project ? (
            <>
              <p className="font-medium">{project.name}</p>
              <p className="text-pretty text-muted-foreground">{project.about}</p>
              <p className="mt-auto text-xs text-muted-foreground">Updated {project.updated}</p>
            </>
          ) : null}
        </div>
      </div>
    </Command>
  );
}
