"use client";

import { LIQUID_TEXT_DEFAULTS, LiquidText } from "@/registry/perception/ui/liquid-text";
import { GSAP_EASES } from "./gsap-eases";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "LiquidText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 4000, step: 10, default: LIQUID_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "amplitude", label: "Amplitude", min: 2, max: 40, step: 1, default: LIQUID_TEXT_DEFAULTS.amplitude, code },
  { kind: "slider", prop: "ripples", label: "Ripples", min: 2, max: 40, step: 1, default: LIQUID_TEXT_DEFAULTS.ripples, code },
  { kind: "select", prop: "easing", label: "Easing", options: GSAP_EASES, default: LIQUID_TEXT_DEFAULTS.easing, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `liquid-text-demo.tsx`. */
export const liquidTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <LiquidText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </LiquidText>
    );
  },
};
