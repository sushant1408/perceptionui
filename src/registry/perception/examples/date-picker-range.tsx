"use client";

import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/registry/perception/ui/button";
import { Calendar } from "@/registry/perception/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/perception/ui/popover";

const short = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

function describe(range: DateRange | undefined) {
  if (!range?.from) return "Pick a date range";
  if (!range.to) return short.format(range.from);
  return `${short.format(range.from)} - ${short.format(range.to)}`;
}

export default function DatePickerRange() {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(2026, 5, 9),
    to: new Date(2026, 5, 20),
  });

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            data-empty={!range?.from}
            className="w-64 justify-start font-normal tabular-nums data-[empty=true]:text-muted-foreground"
          />
        }
      >
        <CalendarIcon aria-hidden data-icon="inline-start" className="text-muted-foreground" />
        {describe(range)}
      </PopoverTrigger>
      {/* A range takes two picks, so the popover stays open until a click outside or Escape. */}
      <PopoverContent align="start" className="w-auto max-w-[calc(100vw-1rem)] p-0" initialFocus={false}>
        <Calendar
          autoFocus
          mode="range"
          selected={range}
          onSelect={setRange}
          numberOfMonths={2}
          defaultMonth={range?.from ?? new Date(2026, 5, 1)}
        />
      </PopoverContent>
    </Popover>
  );
}
