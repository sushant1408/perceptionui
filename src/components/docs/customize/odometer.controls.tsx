"use client";

import { Shuffle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { ODOMETER_DEFAULTS, Odometer } from "@/registry/perception/ui/odometer";
import type { Control, ControlsDef, ControlValues } from "./types";

const code = [{ tag: "Odometer" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 100, max: 3000, step: 10, default: ODOMETER_DEFAULTS.duration, code },
  { kind: "slider", prop: "stagger", label: "Stagger", min: 0, max: 200, step: 5, default: ODOMETER_DEFAULTS.stagger, code },
  { kind: "slider", prop: "bounce", label: "Bounce", min: 0, max: 0.7, step: 0.05, default: ODOMETER_DEFAULTS.bounce, code },
];

const values = [12480, 13207, 9864, 48215];

function Playground({ settings }: { settings: ControlValues }) {
  const [index, setIndex] = useState(0);
  const changed = Object.fromEntries(controls.filter((control) => settings[control.prop] !== control.default).map((control) => [control.prop, settings[control.prop]]));
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-col items-center gap-1.5">
        <Odometer value={values[index]} aria-live="polite" className="text-5xl font-semibold tracking-[-0.04em]" {...changed} />
        <span className="text-sm text-muted-foreground">people noticed this week</span>
      </div>
      <Button variant="outline" size="sm" onClick={() => setIndex((i) => (i + 1) % values.length)}>
        <Shuffle data-icon="inline-start" aria-hidden />
        Change the number
      </Button>
    </div>
  );
}

/** The demo with the panel's settings. At defaults it renders exactly `odometer-demo.tsx`. */
export const odometerControls: ControlsDef = {
  controls,
  render: (settings) => <Playground settings={settings} />,
};
