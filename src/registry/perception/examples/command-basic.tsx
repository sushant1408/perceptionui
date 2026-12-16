"use client";

import { useState } from "react";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/registry/perception/ui/command";

const frameworks = ["Next.js", "React Router", "Astro", "Vite", "TanStack Start", "Remix"];

export default function CommandBasic() {
  const [picked, setPicked] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Command>
        <CommandInput placeholder="Search frameworks..." />
        <CommandList>
          <CommandEmpty>No framework found.</CommandEmpty>
          {frameworks.map((framework) => (
            <CommandItem key={framework} onSelect={setPicked}>
              {framework}
            </CommandItem>
          ))}
        </CommandList>
      </Command>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {picked ? `Picked ${picked}.` : "Pick one with Enter or a click."}
      </p>
    </div>
  );
}
