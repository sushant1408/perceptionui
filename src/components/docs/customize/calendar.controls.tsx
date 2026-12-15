"use client";

import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { Calendar } from "@/registry/perception/ui/calendar";
import { unless } from "./code";
import type { ControlsDef, ControlValues } from "./types";

const june = new Date(2026, 5, 1);

/** Switching to range swaps the selection's shape, so the code changes more than a prop. */
function toRange(source: string, choice: unknown) {
  if (choice !== "range") return source;
  return source
    .replace('import { useState } from "react";', 'import { useState } from "react";\nimport type { DateRange } from "react-day-picker";')
    .replace(
      "const [date, setDate] = useState<Date | undefined>(new Date(2026, 5, 12));",
      "const [range, setRange] = useState<DateRange | undefined>({\n    from: new Date(2026, 5, 9),\n    to: new Date(2026, 5, 20),\n  });",
    )
    .replace('mode="single"', 'mode="range"')
    .replace("selected={date}", "selected={range}")
    .replace("onSelect={setDate}", "onSelect={setRange}");
}

function Playground({ values }: { values: ControlValues }) {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 5, 12));
  const [range, setRange] = useState<DateRange | undefined>({ from: new Date(2026, 5, 9), to: new Date(2026, 5, 20) });
  const shared = {
    defaultMonth: june,
    captionLayout: values.caption === "dropdown" ? ("dropdown" as const) : undefined,
    numberOfMonths: values.months === "2" ? 2 : undefined,
    showWeekNumber: values.weekNumbers ? true : undefined,
    className: "rounded-lg border",
  };
  return values.mode === "range" ? (
    <Calendar mode="range" selected={range} onSelect={setRange} {...shared} />
  ) : (
    <Calendar mode="single" selected={date} onSelect={setDate} {...shared} />
  );
}

/** The Calendar demo with the panel's values. At defaults it renders exactly `calendar-demo.tsx`. */
export const calendarControls: ControlsDef = {
  controls: [
    { kind: "select", prop: "mode", label: "Mode", options: ["single", "range"], default: "single", code: toRange },
    {
      kind: "select",
      prop: "caption",
      label: "Caption",
      options: ["label", "dropdown"],
      default: "label",
      code: [{ tag: "Calendar", prop: "captionLayout", value: unless("label") }],
    },
    {
      kind: "select",
      prop: "months",
      label: "Months",
      options: ["1", "2"],
      default: "1",
      code: [{ tag: "Calendar", prop: "numberOfMonths", value: (c) => (c === "1" ? null : { expr: "2" }) }],
    },
    { kind: "toggle", prop: "weekNumbers", label: "Week numbers", default: false, code: [{ tag: "Calendar", prop: "showWeekNumber" }] },
  ],
  render: (values) => <Playground values={values} />,
};
