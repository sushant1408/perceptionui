"use client";

import { POP_TEXT_DEFAULTS, PopText } from "@/registry/perception/ui/pop-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "PopText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 1500, step: 10, default: POP_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "stagger", label: "Stagger", min: 0, max: 150, step: 1, default: POP_TEXT_DEFAULTS.stagger, code },
  { kind: "slider", prop: "bounce", label: "Bounce", min: 0, max: 0.7, step: 0.05, default: POP_TEXT_DEFAULTS.bounce, code },
  { kind: "slider", prop: "fromScale", label: "Start scale", min: 0, max: 0.9, step: 0.05, default: POP_TEXT_DEFAULTS.fromScale, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `pop-text-demo.tsx`. */
export const popTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <PopText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </PopText>
    );
  },
};
