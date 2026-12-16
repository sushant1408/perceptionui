"use client";

import { Calculator, Calendar, CreditCard, Settings, Smile, User } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/registry/perception/ui/command";

export default function CommandDemo() {
  return (
    <Command className="max-w-sm">
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Suggestions">
          <CommandItem>
            <Calendar aria-hidden /> Calendar
          </CommandItem>
          <CommandItem>
            <Smile aria-hidden /> Search emoji
          </CommandItem>
          <CommandItem disabled>
            <Calculator aria-hidden /> Calculator
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Settings">
          <CommandItem>
            <User aria-hidden /> Profile <CommandShortcut>Cmd P</CommandShortcut>
          </CommandItem>
          <CommandItem keywords={["payment", "invoice"]}>
            <CreditCard aria-hidden /> Billing <CommandShortcut>Cmd B</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <Settings aria-hidden /> Settings <CommandShortcut>Cmd S</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
