"use client";

import { TILT_TEXT_DEFAULTS, TiltText } from "@/registry/perception/ui/tilt-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "TiltText" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: "var(--brand)", code },
  { kind: "slider", prop: "tilt", label: "Tilt", min: 2, max: 30, step: 1, default: TILT_TEXT_DEFAULTS.tilt, code },
  { kind: "slider", prop: "depth", label: "Depth", min: 0, max: 120, step: 2, default: TILT_TEXT_DEFAULTS.depth, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `tilt-text-demo.tsx`. */
export const tiltTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <TiltText as="h2" color="var(--brand)" className="text-center text-4xl font-semibold tracking-[-0.03em] sm:text-5xl" {...changed}>
        Refuse to be boring.
      </TiltText>
    );
  },
};
