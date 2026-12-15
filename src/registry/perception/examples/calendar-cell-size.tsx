"use client";

import { useState } from "react";
import type { DateRange, DayButtonProps } from "react-day-picker";
import { Calendar, CalendarDayButton } from "@/registry/perception/ui/calendar";

/** A night's price under each day: more at the weekend. */
function PricedDay({ children, ...props }: DayButtonProps) {
  const weekend = [0, 5, 6].includes(props.day.date.getDay());
  return (
    <CalendarDayButton {...props} className="flex-col gap-0.5 leading-none">
      {children}
      {!props.modifiers.outside && (
        <span className="text-[10px] text-current opacity-70">{weekend ? "$160" : "$120"}</span>
      )}
    </CalendarDayButton>
  );
}

export default function CalendarCellSize() {
  const [range, setRange] = useState<DateRange | undefined>({ from: new Date(2026, 5, 12), to: new Date(2026, 5, 15) });

  return (
    <Calendar
      mode="range"
      selected={range}
      onSelect={setRange}
      defaultMonth={new Date(2026, 5, 1)}
      components={{ DayButton: PricedDay }}
      className="rounded-lg border [--cell-size:2.75rem] pointer-coarse:[--cell-size:3rem]"
    />
  );
}
