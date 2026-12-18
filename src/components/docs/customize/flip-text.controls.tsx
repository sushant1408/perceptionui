"use client";

import { FLIP_TEXT_DEFAULTS, FlipText } from "@/registry/perception/ui/flip-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "FlipText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 2000, step: 10, default: FLIP_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "stagger", label: "Stagger", min: 0, max: 150, step: 1, default: FLIP_TEXT_DEFAULTS.stagger, code },
  { kind: "slider", prop: "angle", label: "Start angle", min: 20, max: 120, step: 5, default: FLIP_TEXT_DEFAULTS.angle, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `flip-text-demo.tsx`. */
export const flipTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <FlipText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </FlipText>
    );
  },
};
