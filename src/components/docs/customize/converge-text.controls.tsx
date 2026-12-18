"use client";

import { CONVERGE_TEXT_DEFAULTS, ConvergeText } from "@/registry/perception/ui/converge-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "ConvergeText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 2000, step: 10, default: CONVERGE_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "spread", label: "Spread", min: 0, max: 1.5, step: 0.05, default: CONVERGE_TEXT_DEFAULTS.spread, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `converge-text-demo.tsx`. */
export const convergeTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <ConvergeText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </ConvergeText>
    );
  },
};
