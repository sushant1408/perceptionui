"use client";

import { LENS_TEXT_DEFAULTS, LensText } from "@/registry/perception/ui/lens-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "LensText" }];
const controls: Control[] = [
  { kind: "slider", prop: "scale", label: "Magnify", min: 1.05, max: 2.2, step: 0.05, default: LENS_TEXT_DEFAULTS.scale, code },
  { kind: "slider", prop: "reach", label: "Reach", min: 20, max: 240, step: 5, default: LENS_TEXT_DEFAULTS.reach, code },
  { kind: "slider", prop: "lift", label: "Lift", min: 0, max: 20, step: 1, default: LENS_TEXT_DEFAULTS.lift, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `lens-text-demo.tsx`. */
export const lensTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <LensText as="h2" className="text-center text-4xl font-semibold tracking-[-0.03em] sm:text-5xl" {...changed}>
        Refuse to be boring.
      </LensText>
    );
  },
};
