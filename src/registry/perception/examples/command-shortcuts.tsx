"use client";

import { Command, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from "@/registry/perception/ui/command";

export default function CommandShortcuts() {
  return (
    <Command className="max-w-sm">
      <CommandInput placeholder="Search actions..." />
      <CommandList>
        <CommandGroup heading="File">
          <CommandItem>
            New file <CommandShortcut>Cmd N</CommandShortcut>
          </CommandItem>
          <CommandItem>
            Open file <CommandShortcut>Cmd O</CommandShortcut>
          </CommandItem>
          <CommandItem>
            Save <CommandShortcut>Cmd S</CommandShortcut>
          </CommandItem>
          <CommandItem>
            Save as... <CommandShortcut>Shift Cmd S</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
