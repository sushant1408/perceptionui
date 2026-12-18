"use client";

import { REPEL_TEXT_DEFAULTS, RepelText } from "@/registry/perception/ui/repel-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "RepelText" }];
const controls: Control[] = [
  { kind: "slider", prop: "reach", label: "Reach", min: 30, max: 300, step: 5, default: REPEL_TEXT_DEFAULTS.reach, code },
  { kind: "slider", prop: "push", label: "Push", min: 2, max: 60, step: 1, default: REPEL_TEXT_DEFAULTS.push, code },
  { kind: "slider", prop: "duration", label: "Duration", min: 100, max: 1200, step: 20, default: REPEL_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "bounce", label: "Bounce", min: 0, max: 0.7, step: 0.05, default: REPEL_TEXT_DEFAULTS.bounce, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `repel-text-demo.tsx`. */
export const repelTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <RepelText as="h2" className="text-center text-4xl font-semibold tracking-[-0.03em] sm:text-5xl" {...changed}>
        Refuse to be boring.
      </RepelText>
    );
  },
};
