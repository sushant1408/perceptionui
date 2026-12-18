"use client";

import { INK_TEXT_DEFAULTS, InkText } from "@/registry/perception/ui/ink-text";
import { GSAP_EASES } from "./gsap-eases";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "InkText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 4000, step: 10, default: INK_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "softness", label: "Softness", min: 0, max: 60, step: 1, default: INK_TEXT_DEFAULTS.softness, code },
  { kind: "slider", prop: "outline", label: "Outline", min: 0, max: 3, step: 0.5, default: INK_TEXT_DEFAULTS.outline, code },
  { kind: "select", prop: "easing", label: "Easing", options: GSAP_EASES, default: INK_TEXT_DEFAULTS.easing, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `ink-text-demo.tsx`. */
export const inkTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <InkText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-5xl font-semibold tracking-[-0.03em] text-balance sm:text-6xl" {...changed}>
        Components that refuse to be boring.
      </InkText>
    );
  },
};
