"use client";

import { useState } from "react";
import { Calendar } from "@/registry/perception/ui/calendar";
import { Card, CardContent, CardFooter } from "@/registry/perception/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/perception/ui/select";

// Pinned so the presets read the same for every visitor.
const today = new Date(2026, 5, 12);
const presets = [
  { value: "0", label: "Today" },
  { value: "1", label: "Tomorrow" },
  { value: "3", label: "In 3 days" },
  { value: "7", label: "In a week" },
  { value: "14", label: "In 2 weeks" },
];

const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

export default function CalendarPresets() {
  const [date, setDate] = useState<Date | undefined>(today);
  const [month, setMonth] = useState(new Date(2026, 5, 1));
  // The preset in use, cleared once a day is picked by hand.
  const [preset, setPreset] = useState<string | null>(null);

  return (
    <Card size="sm" className="w-fit">
      <CardContent>
        <Calendar
          mode="single"
          selected={date}
          onSelect={(next) => {
            setDate(next);
            setPreset(null);
          }}
          month={month}
          onMonthChange={setMonth}
          today={today}
          className="p-0"
        />
      </CardContent>
      <CardFooter className="border-t">
        <Select
          items={presets}
          value={preset}
          onValueChange={(value) => {
            if (value === null) return;
            const next = addDays(today, Number(value));
            setPreset(value);
            setDate(next);
            setMonth(new Date(next.getFullYear(), next.getMonth(), 1));
          }}
        >
          <SelectTrigger aria-label="Jump to a date" className="w-full">
            <SelectValue placeholder="Jump to a date" />
          </SelectTrigger>
          <SelectContent>
            {presets.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardFooter>
    </Card>
  );
}
