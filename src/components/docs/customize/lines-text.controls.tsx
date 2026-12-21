"use client";

import { LINES_TEXT_DEFAULTS, LinesText } from "@/registry/perception/ui/lines-text";
import { GSAP_EASES } from "./gsap-eases";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "LinesText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 2000, step: 10, default: LINES_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "stagger", label: "Stagger", min: 0, max: 400, step: 1, default: LINES_TEXT_DEFAULTS.stagger, code },
  { kind: "select", prop: "easing", label: "Easing", options: GSAP_EASES, default: LINES_TEXT_DEFAULTS.easing, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `lines-text-demo.tsx`. */
export const linesTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <LinesText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </LinesText>
    );
  },
};
