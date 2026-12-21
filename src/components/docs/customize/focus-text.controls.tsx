"use client";

import { FOCUS_TEXT_DEFAULTS, FocusText } from "@/registry/perception/ui/focus-text";
import { GSAP_EASES } from "./gsap-eases";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "FocusText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 2000, step: 10, default: FOCUS_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "stagger", label: "Stagger", min: 0, max: 80, step: 1, default: FOCUS_TEXT_DEFAULTS.stagger, code },
  { kind: "slider", prop: "blur", label: "Blur", min: 0, max: 24, step: 1, default: FOCUS_TEXT_DEFAULTS.blur, code },
  { kind: "select", prop: "easing", label: "Easing", options: GSAP_EASES, default: FOCUS_TEXT_DEFAULTS.easing, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `focus-text-demo.tsx`. */
export const focusTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <FocusText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </FocusText>
    );
  },
};
