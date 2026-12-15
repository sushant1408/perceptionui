"use client";

import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Calendar } from "@/registry/perception/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/perception/ui/popover";

const long = new Intl.DateTimeFormat("en-US", { dateStyle: "long" });

export default function DatePickerDemo() {
  const [date, setDate] = useState<Date>();
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            data-empty={!date}
            className="w-60 justify-start font-normal data-[empty=true]:text-muted-foreground"
          />
        }
      >
        <CalendarIcon aria-hidden data-icon="inline-start" className="text-muted-foreground" />
        {date ? long.format(date) : "Pick a date"}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0" initialFocus={false}>
        <Calendar
          autoFocus
          mode="single"
          selected={date}
          onSelect={(next) => {
            setDate(next);
            setOpen(false);
          }}
          defaultMonth={date ?? new Date(2026, 5, 1)}
        />
      </PopoverContent>
    </Popover>
  );
}
