"use client";

import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/registry/perception/ui/command";

const timeZones = [
  "Pacific/Honolulu", "America/Anchorage", "America/Los_Angeles", "America/Denver", "America/Chicago",
  "America/New_York", "America/Sao_Paulo", "Atlantic/Reykjavik", "Europe/London", "Europe/Paris",
  "Europe/Berlin", "Europe/Athens", "Africa/Cairo", "Africa/Nairobi", "Asia/Dubai", "Asia/Karachi",
  "Asia/Kolkata", "Asia/Dhaka", "Asia/Bangkok", "Asia/Singapore", "Asia/Shanghai", "Asia/Tokyo",
  "Australia/Sydney", "Pacific/Auckland",
];

export default function CommandScrollable() {
  return (
    <Command className="max-w-sm">
      <CommandInput placeholder="Search time zones..." />
      <CommandList>
        <CommandEmpty>No time zone found.</CommandEmpty>
        <CommandGroup heading="Time zones">
          {timeZones.map((zone) => (
            <CommandItem key={zone} value={zone} keywords={[zone.replace(/_/g, " ")]}>
              {zone.split("/")[1].replace(/_/g, " ")}
              <span className="ml-auto text-xs text-muted-foreground">{zone.split("/")[0]}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
