"use client";

import { COUNT_UP_DEFAULTS, CountUp } from "@/registry/perception/ui/count-up";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "CountUp" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 200, max: 5000, step: 50, default: COUNT_UP_DEFAULTS.duration, code },
  { kind: "slider", prop: "from", label: "From", min: 0, max: 40000, step: 1000, default: COUNT_UP_DEFAULTS.from, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `count-up-demo.tsx`. */
export const countUpControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key counts again whenever a setting changes.
    return (
      <div className="flex flex-col items-center gap-1.5">
        <CountUp key={JSON.stringify(values)} value={48200} className="text-5xl font-semibold tracking-[-0.04em]" {...changed} />
        <span className="text-sm text-muted-foreground">frames rendered today</span>
      </div>
    );
  },
};
