"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Calendar } from "@/registry/perception/ui/calendar";
import { Field, FieldGroup, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/perception/ui/popover";

const medium = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

export default function DatePickerTime() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 5, 12));
  const [open, setOpen] = useState(false);
  const labelId = useId();
  const valueId = useId();

  return (
    <FieldGroup className="max-w-xs flex-row gap-3">
      <Field>
        <FieldLabel id={labelId} render={<span />} nativeLabel={false}>
          Date
        </FieldLabel>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                aria-labelledby={`${labelId} ${valueId}`}
                data-empty={!date}
                className="w-36 justify-between font-normal data-[empty=true]:text-muted-foreground"
              />
            }
          >
            <span id={valueId}>{date ? medium.format(date) : "Select date"}</span>
            <ChevronDown aria-hidden data-icon="inline-end" className="text-muted-foreground" />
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
      </Field>
      <Field>
        <FieldLabel>Time</FieldLabel>
        <Input
          type="time"
          step="1"
          defaultValue="10:30:00"
          className="w-32 [&::-webkit-calendar-picker-indicator]:hidden"
        />
      </Field>
    </FieldGroup>
  );
}
