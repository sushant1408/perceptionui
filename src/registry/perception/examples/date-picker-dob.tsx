"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Calendar } from "@/registry/perception/ui/calendar";
import { Field, FieldLabel } from "@/registry/perception/ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/perception/ui/popover";

const long = new Intl.DateTimeFormat("en-US", { dateStyle: "long" });

export default function DatePickerDob() {
  const [date, setDate] = useState<Date>();
  const [open, setOpen] = useState(false);
  const labelId = useId();
  const valueId = useId();

  return (
    <Field className="w-full max-w-60">
      <FieldLabel id={labelId} render={<span />} nativeLabel={false}>
        Date of birth
      </FieldLabel>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              aria-labelledby={`${labelId} ${valueId}`}
              data-empty={!date}
              className="w-full justify-between font-normal data-[empty=true]:text-muted-foreground"
            />
          }
        >
          <span id={valueId}>{date ? long.format(date) : "Select date"}</span>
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
            captionLayout="dropdown"
            startMonth={new Date(1926, 0, 1)}
            endMonth={new Date(2026, 11, 31)}
            defaultMonth={date ?? new Date(1996, 0, 1)}
          />
        </PopoverContent>
      </Popover>
    </Field>
  );
}
