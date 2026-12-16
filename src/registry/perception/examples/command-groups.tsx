"use client";

import { Bell, FileText, Folder, Palette, Users } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/registry/perception/ui/command";

export default function CommandGroups() {
  return (
    <Command className="max-w-sm">
      <CommandInput placeholder="Search Northwind..." />
      <CommandList>
        <CommandEmpty>Nothing in Northwind matches that.</CommandEmpty>
        <CommandGroup heading="Projects">
          <CommandItem>
            <Folder aria-hidden /> northwind-web
          </CommandItem>
          <CommandItem>
            <Folder aria-hidden /> northwind-api
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Docs">
          <CommandItem>
            <FileText aria-hidden /> Getting started
          </CommandItem>
          <CommandItem>
            <FileText aria-hidden /> Deploying to production
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Settings">
          <CommandItem keywords={["members", "invite"]}>
            <Users aria-hidden /> Team
          </CommandItem>
          <CommandItem keywords={["email", "alerts"]}>
            <Bell aria-hidden /> Notifications
          </CommandItem>
          <CommandItem keywords={["theme", "dark", "light"]}>
            <Palette aria-hidden /> Appearance
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
