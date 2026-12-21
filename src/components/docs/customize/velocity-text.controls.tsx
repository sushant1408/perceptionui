"use client";

import { VELOCITY_TEXT_DEFAULTS, VelocityText } from "@/registry/perception/ui/velocity-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "VelocityText" }];
const controls: Control[] = [
  { kind: "slider", prop: "lean", label: "Lean", min: 1, max: 20, step: 1, default: VELOCITY_TEXT_DEFAULTS.lean, code },
  { kind: "slider", prop: "resistance", label: "Resistance", min: 60, max: 1200, step: 20, default: VELOCITY_TEXT_DEFAULTS.resistance, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `velocity-text-demo.tsx`. */
export const velocityTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <VelocityText as="h2" className="text-center text-4xl font-semibold tracking-[-0.03em] sm:text-5xl" {...changed}>
        Refuse to be boring.
      </VelocityText>
    );
  },
};
