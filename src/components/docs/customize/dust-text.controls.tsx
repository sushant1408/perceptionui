"use client";

import { DUST_TEXT_DEFAULTS, DustText } from "@/registry/perception/ui/dust-text";
import { GSAP_EASES } from "./gsap-eases";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "DustText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 4000, step: 10, default: DUST_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "spacing", label: "Spacing", min: 1, max: 6, step: 1, default: DUST_TEXT_DEFAULTS.spacing, code },
  { kind: "slider", prop: "scatter", label: "Scatter", min: 10, max: 200, step: 1, default: DUST_TEXT_DEFAULTS.scatter, code },
  { kind: "select", prop: "easing", label: "Easing", options: GSAP_EASES, default: DUST_TEXT_DEFAULTS.easing, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `dust-text-demo.tsx`. */
export const dustTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <DustText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </DustText>
    );
  },
};
