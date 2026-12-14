"use client";

import { CalendarRange } from "lucide-react";
import { type FormEvent, useId, useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/registry/perception/ui/popover";

// A pinned locale and time zone, so the server and the browser show the same dates.
const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const formatDay = (day: string) => dateFormat.format(new Date(`${day}T00:00:00Z`));

export default function FieldPopover() {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState({ from: "2026-12-01", to: "2026-12-31" });
  const labelId = useId();
  const valueId = useId();

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setRange({ from: String(data.get("from")), to: String(data.get("to")) });
    setOpen(false);
  }

  return (
    <Field className="w-full max-w-xs">
      <FieldLabel id={labelId} render={<span />} nativeLabel={false}>
        Reporting period
      </FieldLabel>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={<Button variant="outline" aria-labelledby={`${labelId} ${valueId}`} className="w-full justify-start font-normal tabular-nums" />}
        >
          <CalendarRange aria-hidden data-icon="inline-start" className="text-muted-foreground" />
          <span id={valueId}>
            {formatDay(range.from)} to {formatDay(range.to)}
          </span>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-(--anchor-width) min-w-64">
          <PopoverHeader>
            <PopoverTitle>Reporting period</PopoverTitle>
            <PopoverDescription>The first and last day to include.</PopoverDescription>
          </PopoverHeader>
          <form onSubmit={apply} className="flex flex-col gap-3">
            <FieldGroup className="gap-3">
              <Field name="from">
                <FieldLabel>From</FieldLabel>
                <Input type="date" defaultValue={range.from} required />
              </Field>
              <Field name="to">
                <FieldLabel>To</FieldLabel>
                <Input type="date" defaultValue={range.to} required />
              </Field>
            </FieldGroup>
            <Button type="submit" className="self-end">
              Apply
            </Button>
          </form>
        </PopoverContent>
      </Popover>
      <FieldDescription>Totals on the dashboard cover these days.</FieldDescription>
    </Field>
  );
}
