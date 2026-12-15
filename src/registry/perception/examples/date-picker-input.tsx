"use client";

import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import { Calendar } from "@/registry/perception/ui/calendar";
import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/registry/perception/ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/perception/ui/popover";

const long = new Intl.DateTimeFormat("en-US", { dateStyle: "long" });

/** A date typed as "July 4, 2026", "2026-07-04" or "7/4/2026", or nothing for anything else. */
function parse(text: string): Date | undefined {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text.trim());
  const date = iso ? new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3])) : new Date(text);
  if (Number.isNaN(date.getTime()) || !/\d{4}/.test(text)) return undefined;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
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
