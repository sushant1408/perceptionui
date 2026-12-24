"use client";

import { AFTERGLOW_TEXT_DEFAULTS, AfterglowText } from "@/registry/perception/ui/afterglow-text";
import { GSAP_EASES } from "./gsap-eases";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "AfterglowText" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: "var(--brand)", code },
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 3000, step: 10, default: AFTERGLOW_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "stagger", label: "Stagger", min: 0, max: 120, step: 1, default: AFTERGLOW_TEXT_DEFAULTS.stagger, code },
  { kind: "slider", prop: "glow", label: "Glow", min: 0, max: 40, step: 1, default: AFTERGLOW_TEXT_DEFAULTS.glow, code },
  { kind: "select", prop: "easing", label: "Easing", options: GSAP_EASES, default: AFTERGLOW_TEXT_DEFAULTS.easing, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `afterglow-text-demo.tsx`. */
export const afterglowTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <AfterglowText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" color="var(--brand)" {...changed}>
        Components that refuse to be boring.
      </AfterglowText>
    );
  },
};
