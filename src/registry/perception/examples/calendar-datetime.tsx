"use client";

import { useState } from "react";
import { Calendar } from "@/registry/perception/ui/calendar";
import { Card, CardContent, CardFooter } from "@/registry/perception/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";

export default function CalendarDatetime() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 5, 12));

  return (
    <Card size="sm" className="w-fit">
      <CardContent>
        <Calendar mode="single" selected={date} onSelect={setDate} defaultMonth={new Date(2026, 5, 1)} className="p-0" />
      </CardContent>
      <CardFooter className="border-t">
        <FieldGroup className="grid w-full grid-cols-2 gap-3">
          <Field>
            <FieldLabel>Start time</FieldLabel>
            <Input type="time" step="1" defaultValue="10:30:00" className="w-full [&::-webkit-calendar-picker-indicator]:hidden" />
          </Field>
          <Field>
            <FieldLabel>End time</FieldLabel>
            <Input type="time" step="1" defaultValue="12:30:00" className="w-full [&::-webkit-calendar-picker-indicator]:hidden" />
          </Field>
        </FieldGroup>
      </CardFooter>
    </Card>
  );
}
