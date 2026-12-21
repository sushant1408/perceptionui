"use client";

import { RISE_TEXT_DEFAULTS, RiseText } from "@/registry/perception/ui/rise-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "RiseText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 2000, step: 10, default: RISE_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "stagger", label: "Stagger", min: 0, max: 150, step: 1, default: RISE_TEXT_DEFAULTS.stagger, code },
  { kind: "slider", prop: "distance", label: "Distance", min: 0, max: 48, step: 1, default: RISE_TEXT_DEFAULTS.distance, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `rise-text-demo.tsx`. */
export const riseTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <RiseText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </RiseText>
    );
  },
};
