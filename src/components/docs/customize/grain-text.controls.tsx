"use client";

import { GRAIN_TEXT_DEFAULTS, GrainText } from "@/registry/perception/ui/grain-text";
import { GSAP_EASES } from "./gsap-eases";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "GrainText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 4000, step: 10, default: GRAIN_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 1, max: 8, step: 1, default: GRAIN_TEXT_DEFAULTS.grainSize, code },
  { kind: "slider", prop: "softness", label: "Softness", min: 0.02, max: 0.6, step: 0.01, default: GRAIN_TEXT_DEFAULTS.softness, code },
  { kind: "select", prop: "easing", label: "Easing", options: GSAP_EASES, default: GRAIN_TEXT_DEFAULTS.easing, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `grain-text-demo.tsx`. */
export const grainTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <GrainText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </GrainText>
    );
  },
};
