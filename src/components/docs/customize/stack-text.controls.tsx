"use client";

import { STACK_TEXT_DEFAULTS, StackText } from "@/registry/perception/ui/stack-text";
import { GSAP_EASES } from "./gsap-eases";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "StackText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 2000, step: 10, default: STACK_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "stagger", label: "Stagger", min: 0, max: 200, step: 1, default: STACK_TEXT_DEFAULTS.stagger, code },
  { kind: "select", prop: "easing", label: "Easing", options: GSAP_EASES, default: STACK_TEXT_DEFAULTS.easing, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `stack-text-demo.tsx`. */
export const stackTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <StackText key={JSON.stringify(values)} as="h2" className="max-w-sm text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </StackText>
    );
  },
};
