"use client";

import { DRIFT_TEXT_DEFAULTS, DriftText } from "@/registry/perception/ui/drift-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "DriftText" }];
const controls: Control[] = [
  { kind: "slider", prop: "amplitude", label: "Drift", min: 0.5, max: 8, step: 0.5, default: DRIFT_TEXT_DEFAULTS.amplitude, code },
  { kind: "slider", prop: "turn", label: "Turn", min: 0, max: 12, step: 0.5, default: DRIFT_TEXT_DEFAULTS.turn, code },
  { kind: "slider", prop: "period", label: "Period", min: 800, max: 8000, step: 100, default: DRIFT_TEXT_DEFAULTS.period, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `drift-text-demo.tsx`. */
export const driftTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <DriftText as="h2" className="text-center text-3xl font-semibold tracking-[-0.03em] sm:text-4xl" {...changed}>
        Refuse to be boring.
      </DriftText>
    );
  },
};
