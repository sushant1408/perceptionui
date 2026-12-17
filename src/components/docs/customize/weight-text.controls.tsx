"use client";

import { WEIGHT_TEXT_DEFAULTS, WeightText } from "@/registry/perception/ui/weight-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "WeightText" }];
const controls: Control[] = [
  { kind: "slider", prop: "reach", label: "Reach", min: 30, max: 400, step: 5, default: WEIGHT_TEXT_DEFAULTS.reach, code },
  { kind: "slider", prop: "nearWeight", label: "Weight under pointer", min: 100, max: 900, step: 50, default: WEIGHT_TEXT_DEFAULTS.nearWeight, code },
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 1000, step: 10, default: WEIGHT_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "bounce", label: "Bounce", min: 0, max: 0.7, step: 0.05, default: WEIGHT_TEXT_DEFAULTS.bounce, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `weight-text-demo.tsx`. */
export const weightTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <WeightText as="h2" className="text-center text-4xl tracking-[-0.03em] sm:text-5xl" {...changed}>
        Refuse to be boring.
      </WeightText>
    );
  },
};
