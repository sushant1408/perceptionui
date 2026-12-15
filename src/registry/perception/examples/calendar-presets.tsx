"use client";

import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Calendar } from "@/registry/perception/ui/calendar";
import { Card, CardContent, CardFooter } from "@/registry/perception/ui/card";

// Pinned so the presets read the same for every visitor.
const today = new Date(2026, 5, 12);
const presets = [
  { label: "Today", days: 0 },
  { label: "Tomorrow", days: 1 },
  { label: "In 3 days", days: 3 },
  { label: "In a week", days: 7 },
  { label: "In 2 weeks", days: 14 },
];

const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

export default function CalendarPresets() {
  const [date, setDate] = useState<Date | undefined>(today);
  const [month, setMonth] = useState(new Date(2026, 5, 1));

  return (
    <Card size="sm" className="w-fit">
      <CardContent>
        <Calendar mode="single" selected={date} onSelect={setDate} month={month} onMonthChange={setMonth} today={today} className="p-0" />
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2 border-t">
        {presets.map((preset) => (
          <Button
            key={preset.label}
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => {
              const next = addDays(today, preset.days);
              setDate(next);
              setMonth(new Date(next.getFullYear(), next.getMonth(), 1));
            }}
          >
            {preset.label}
          </Button>
        ))}
      </CardFooter>
    </Card>
  );
}
