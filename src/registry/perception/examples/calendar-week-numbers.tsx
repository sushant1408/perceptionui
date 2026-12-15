"use client";

import { useState } from "react";
import { Calendar } from "@/registry/perception/ui/calendar";

export default function CalendarWeekNumbers() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 5, 12));

  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={setDate}
      showWeekNumber
      defaultMonth={new Date(2026, 5, 1)}
      className="rounded-lg border"
    />
  );
}
