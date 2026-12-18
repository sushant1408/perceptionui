"use client";

import { SHINE_TEXT_DEFAULTS, ShineText } from "@/registry/perception/ui/shine-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "ShineText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 300, max: 5000, step: 50, default: SHINE_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "rest", label: "Rest between", min: 0, max: 6000, step: 100, default: SHINE_TEXT_DEFAULTS.rest, code },
  { kind: "slider", prop: "band", label: "Band width", min: 4, max: 40, step: 1, default: SHINE_TEXT_DEFAULTS.band, code },
  { kind: "slider", prop: "dim", label: "Base opacity", min: 0.1, max: 0.9, step: 0.05, default: SHINE_TEXT_DEFAULTS.dim, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `shine-text-demo.tsx`. */
export const shineTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <ShineText as="h2" className="text-center text-3xl font-semibold tracking-[-0.03em] sm:text-4xl" {...changed}>
        Refuse to be boring.
      </ShineText>
    );
  },
};
