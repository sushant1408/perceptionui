"use client";

import { ROLL_TEXT_DEFAULTS, RollText } from "@/registry/perception/ui/roll-text";
import { GSAP_EASES } from "./gsap-eases";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "RollText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 1200, step: 10, default: ROLL_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "stagger", label: "Stagger", min: 0, max: 60, step: 1, default: ROLL_TEXT_DEFAULTS.stagger, code },
  { kind: "select", prop: "easing", label: "Easing", options: GSAP_EASES, default: ROLL_TEXT_DEFAULTS.easing, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `roll-text-demo.tsx`. */
export const rollTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <RollText as="h2" className="text-center text-4xl font-semibold tracking-[-0.03em] sm:text-5xl" {...changed}>
        Refuse to be boring.
      </RollText>
    );
  },
};
