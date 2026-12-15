"use client";

import { CalendarIcon } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Calendar } from "@/registry/perception/ui/calendar";
import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/perception/ui/popover";

const long = new Intl.DateTimeFormat("en-US", { dateStyle: "long" });

export default function DatePickerBasic() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 5, 12));
  const [open, setOpen] = useState(false);
  const labelId = useId();
  const valueId = useId();

  return (
    <Field className="w-full max-w-60">
      <FieldLabel id={labelId} render={<span />} nativeLabel={false}>
        Subscription date
      </FieldLabel>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              aria-labelledby={`${labelId} ${valueId}`}
              data-empty={!date}
              className="w-full justify-start font-normal data-[empty=true]:text-muted-foreground"
            />
          }
        >
          <CalendarIcon aria-hidden data-icon="inline-start" className="text-muted-foreground" />
          <span id={valueId}>{date ? long.format(date) : "Pick a date"}</span>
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
      <FieldDescription>Billing renews on this day each month.</FieldDescription>
    </Field>
  );
}
