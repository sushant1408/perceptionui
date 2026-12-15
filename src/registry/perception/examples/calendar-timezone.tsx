"use client";

import { useState, useSyncExternalStore } from "react";
import { TZDate } from "react-day-picker";
import { Calendar } from "@/registry/perception/ui/calendar";

const timeZone = "America/New_York";
const noop = () => () => {};
/** False on the server and while hydrating, true once the page is live. */
const useLive = () => useSyncExternalStore(noop, () => true, () => false);

export default function CalendarTimezone() {
  // A TZDate reads the clock when it's made, which a prerendered page can't do. Until the page is
  // live, the same month shows with plain dates: it looks identical, then New York dates take over.
  if (useLive()) return <NewYorkCalendar />;
  return (
    <Layout
      calendar={
        <Calendar mode="single" selected={new Date(2026, 5, 12)} defaultMonth={new Date(2026, 5, 1)} className="rounded-lg border" />
      }
      caption="Friday, June 12, 2026"
    />
  );
}

const long = new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone });

function NewYorkCalendar() {
  // Dates made in the calendar's time zone, so every visitor sees the same day selected.
  const [date, setDate] = useState<Date | undefined>(() => new TZDate(2026, 5, 12, timeZone));

  return (
    <Layout
      calendar={
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          timeZone={timeZone}
          defaultMonth={new TZDate(2026, 5, 1, timeZone)}
          className="rounded-lg border"
        />
      }
      caption={date ? long.format(date) : "No date"}
    />
  );
}

function Layout({ calendar, caption }: { calendar: React.ReactNode; caption: string }) {
  return (
    <div className="flex flex-col items-center gap-3">
      {calendar}
      <p className="text-[13px] text-muted-foreground">{caption}, New York time</p>
    </div>
  );
}
