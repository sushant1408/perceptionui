"use client";

import { useState } from "react";
import { TZDate } from "react-day-picker";
import { Calendar } from "@/registry/perception/ui/calendar";

const timeZone = "America/New_York";
const long = new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone });

export default function CalendarTimezone() {
  // Dates made in the calendar's time zone, so every visitor sees the same day selected.
  const [date, setDate] = useState<Date | undefined>(new TZDate(2026, 5, 12, timeZone));

  return (
    <div className="flex flex-col items-center gap-3">
      <Calendar
        mode="single"
        selected={date}
        onSelect={setDate}
        timeZone={timeZone}
        defaultMonth={new TZDate(2026, 5, 1, timeZone)}
        className="rounded-lg border"
      />
      <p className="text-[13px] text-muted-foreground">
        {date ? long.format(date) : "No date"}, New York time
      </p>
    </div>
  );
}
