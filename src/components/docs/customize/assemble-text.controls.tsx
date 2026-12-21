"use client";

import { ASSEMBLE_TEXT_DEFAULTS, AssembleText } from "@/registry/perception/ui/assemble-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "AssembleText" }];
const controls: Control[] = [
  { kind: "slider", prop: "scatter", label: "Scatter", min: 10, max: 200, step: 5, default: ASSEMBLE_TEXT_DEFAULTS.scatter, code },
  { kind: "slider", prop: "turn", label: "Turn", min: 0, max: 180, step: 5, default: ASSEMBLE_TEXT_DEFAULTS.turn, code },
  { kind: "slider", prop: "smoothing", label: "Smoothing", min: 0, max: 2000, step: 100, default: ASSEMBLE_TEXT_DEFAULTS.smoothing, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `assemble-text-demo.tsx`. */
export const assembleTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <AssembleText as="h2" className="text-center text-4xl font-semibold tracking-[-0.03em] sm:text-5xl" {...changed}>
        Refuse to be boring.
      </AssembleText>
    );
  },
};
