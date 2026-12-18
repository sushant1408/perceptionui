"use client";

import { CAST_TEXT_DEFAULTS, CastText } from "@/registry/perception/ui/cast-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "CastText" }];
const controls: Control[] = [
  { kind: "slider", prop: "distance", label: "Distance", min: 4, max: 60, step: 1, default: CAST_TEXT_DEFAULTS.distance, code },
  { kind: "slider", prop: "blur", label: "Blur", min: 0, max: 40, step: 1, default: CAST_TEXT_DEFAULTS.blur, code },
  { kind: "slider", prop: "strength", label: "Strength", min: 5, max: 60, step: 1, default: CAST_TEXT_DEFAULTS.strength, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `cast-text-demo.tsx`. */
export const castTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <CastText as="h2" className="text-center text-4xl font-semibold tracking-[-0.03em] sm:text-5xl" {...changed}>
        Refuse to be boring.
      </CastText>
    );
  },
};
