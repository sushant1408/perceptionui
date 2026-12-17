"use client";

import { SHEAR_TEXT_DEFAULTS, ShearText } from "@/registry/perception/ui/shear-text";
import { GSAP_EASES } from "./gsap-eases";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "ShearText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 2000, step: 10, default: SHEAR_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "stagger", label: "Stagger", min: 0, max: 300, step: 1, default: SHEAR_TEXT_DEFAULTS.stagger, code },
  { kind: "slider", prop: "slant", label: "Slant", min: 0, max: 45, step: 1, default: SHEAR_TEXT_DEFAULTS.slant, code },
  { kind: "select", prop: "easing", label: "Easing", options: GSAP_EASES, default: SHEAR_TEXT_DEFAULTS.easing, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `shear-text-demo.tsx`. */
export const shearTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <ShearText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </ShearText>
    );
  },
};
