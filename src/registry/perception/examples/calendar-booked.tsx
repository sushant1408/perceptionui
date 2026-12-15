"use client";

import { useState } from "react";
import { Calendar } from "@/registry/perception/ui/calendar";

const booked = [new Date(2026, 5, 3), new Date(2026, 5, 10), new Date(2026, 5, 17), new Date(2026, 5, 24)];

export default function CalendarBooked() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 5, 12));

  return (
    <div className="flex flex-col items-center gap-3">
      <Calendar
        mode="single"
        selected={date}
        onSelect={setDate}
        defaultMonth={new Date(2026, 5, 1)}
        disabled={[...booked, { dayOfWeek: [0, 6] }]}
        modifiers={{ booked }}
        modifiersClassNames={{ booked: "[&>button]:line-through" }}
        className="rounded-lg border"
      />
      <p className="text-[13px] text-muted-foreground">Booked days are struck through. Weekends are closed.</p>
    </div>
  );
}
