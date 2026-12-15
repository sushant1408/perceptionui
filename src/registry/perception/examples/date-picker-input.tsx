"use client";

import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import { Calendar } from "@/registry/perception/ui/calendar";
import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/registry/perception/ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/perception/ui/popover";

const long = new Intl.DateTimeFormat("en-US", { dateStyle: "long" });

const months = Array.from({ length: 12 }, (_, month) =>
  new Intl.DateTimeFormat("en-US", { month: "long" }).format(new Date(2026, month, 1)).toLowerCase(),
);

/** A real day, or nothing: Feb 30 doesn't roll over into March. */
function day(year: number, month: number, date: number): Date | undefined {
  const result = new Date(year, month, date);
  return result.getFullYear() === year && result.getMonth() === month && result.getDate() === date ? result : undefined;
}

/** A month from its name or a 3+ letter start of it: "Sep", "sept", "September". */
const monthFrom = (name: string) => {
  const start = name.toLowerCase().replace(/\.$/, "");
  return start.length >= 3 ? months.findIndex((month) => month.startsWith(start)) : -1;
};

/**
 * A whole date typed as "2026-07-04", "7/4/2026", "July 4, 2026" or "4 July 2026", or nothing.
 * Partial dates ("2026", "2026-07") and impossible ones select nothing, so the calendar stays put
 * while you type.
 */
function parse(text: string): Date | undefined {
  const value = text.trim();
  let match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
  if (match) return day(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);
  if (match) return day(Number(match[3]), Number(match[1]) - 1, Number(match[2]));
  match = /^([a-z]+\.?)\s+(\d{1,2}),?\s+(\d{4})$/i.exec(value);
  if (match && monthFrom(match[1]) >= 0) return day(Number(match[3]), monthFrom(match[1]), Number(match[2]));
  match = /^(\d{1,2})\s+([a-z]+\.?),?\s+(\d{4})$/i.exec(value);
  if (match && monthFrom(match[2]) >= 0) return day(Number(match[3]), monthFrom(match[2]), Number(match[1]));
  return undefined;
}

export default function DatePickerInput() {
  const [text, setText] = useState("June 12, 2026");
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 5, 12));
  const [month, setMonth] = useState(new Date(2026, 5, 1));
  const [open, setOpen] = useState(false);

  return (
    <Field className="w-full max-w-64">
      <FieldLabel>Delivery date</FieldLabel>
      <InputGroup>
        <InputGroupInput
          value={text}
          placeholder="June 12, 2026"
          autoComplete="off"
          onChange={(event) => {
            const next = event.target.value;
            setText(next);
            const parsed = parse(next);
            setDate(parsed);
            if (parsed) setMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setOpen(true);
            }
          }}
        />
        <InputGroupAddon align="inline-end">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger render={<InputGroupButton size="icon-xs" aria-label="Select date" />}>
              <CalendarIcon aria-hidden />
            </PopoverTrigger>
            <PopoverContent align="end" sideOffset={10} className="w-auto p-0" initialFocus={false}>
              <Calendar
                autoFocus
                mode="single"
                selected={date}
                month={month}
                onMonthChange={setMonth}
                onSelect={(next) => {
                  setDate(next);
                  setText(next ? long.format(next) : "");
                  setOpen(false);
                }}
              />
            </PopoverContent>
          </Popover>
        </InputGroupAddon>
      </InputGroup>
      <FieldDescription>Type a date, or press the arrow down key to pick one.</FieldDescription>
    </Field>
  );
}
