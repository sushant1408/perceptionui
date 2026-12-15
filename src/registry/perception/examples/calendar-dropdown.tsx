"use client";

import { useState } from "react";
import { Calendar } from "@/registry/perception/ui/calendar";

export default function CalendarDropdown() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 5, 12));

  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={setDate}
      captionLayout="dropdown"
      startMonth={new Date(1926, 0, 1)}
      endMonth={new Date(2026, 11, 31)}
      defaultMonth={new Date(2026, 5, 1)}
      className="rounded-lg border"
    />
  );
}
