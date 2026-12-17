"use client";

import { HALVES_TEXT_DEFAULTS, HalvesText } from "@/registry/perception/ui/halves-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "HalvesText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 2000, step: 10, default: HALVES_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "distance", label: "Distance", min: 0, max: 200, step: 4, default: HALVES_TEXT_DEFAULTS.distance, code },
  { kind: "slider", prop: "secondDelay", label: "Second half delay", min: 0, max: 400, step: 10, default: HALVES_TEXT_DEFAULTS.secondDelay, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `halves-text-demo.tsx`. */
export const halvesTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <HalvesText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </HalvesText>
    );
  },
};
