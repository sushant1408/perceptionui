"use client";

import { RANDOM_TEXT_DEFAULTS, RandomText } from "@/registry/perception/ui/random-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "RandomText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 2000, step: 10, default: RANDOM_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "spread", label: "Spread", min: 0, max: 2000, step: 10, default: RANDOM_TEXT_DEFAULTS.spread, code },
  { kind: "slider", prop: "blur", label: "Blur", min: 0, max: 16, step: 1, default: RANDOM_TEXT_DEFAULTS.blur, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `random-text-demo.tsx`. */
export const randomTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <RandomText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </RandomText>
    );
  },
};
