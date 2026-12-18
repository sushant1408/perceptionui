"use client";

import { WIPE_TEXT_DEFAULTS, WipeText } from "@/registry/perception/ui/wipe-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "WipeText" }];
const controls: Control[] = [
  { kind: "slider", prop: "duration", label: "Duration", min: 50, max: 3000, step: 10, default: WIPE_TEXT_DEFAULTS.duration, code },
  { kind: "slider", prop: "softness", label: "Edge softness", min: 0, max: 60, step: 1, default: WIPE_TEXT_DEFAULTS.softness, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `wipe-text-demo.tsx`. */
export const wipeTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    // A new key replays the entrance whenever a setting changes.
    return (
      <WipeText key={JSON.stringify(values)} as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" {...changed}>
        Components that refuse to be boring.
      </WipeText>
    );
  },
};
