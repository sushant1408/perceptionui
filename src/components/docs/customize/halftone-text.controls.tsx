"use client";

import { HALFTONE_TEXT_DEFAULTS, HalftoneText } from "@/registry/perception/ui/halftone-text";
import { GSAP_EASES } from "./gsap-eases";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "HalftoneText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 4000, step: 10, default: HALFTONE_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "dotSpacing", label: "Dot spacing", min: 3, max: 14, step: 1, default: HALFTONE_TEXT_DEFAULTS.dotSpacing, code },
  { kind: "select", prop: "easing", label: "Easing", options: GSAP_EASES, default: HALFTONE_TEXT_DEFAULTS.easing, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `halftone-text-demo.tsx`. */
export const halftoneTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <HalftoneText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </HalftoneText>
    );
  },
};
