"use client";

import { FLASHLIGHT_TEXT_DEFAULTS, FlashlightText } from "@/registry/perception/ui/flashlight-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "FlashlightText" }];
const controls: Control[] = [
  { kind: "slider", prop: "radius", label: "Radius", min: 40, max: 300, step: 5, default: FLASHLIGHT_TEXT_DEFAULTS.radius, code },
  { kind: "slider", prop: "softness", label: "Softness", min: 0, max: 100, step: 1, default: FLASHLIGHT_TEXT_DEFAULTS.softness, code },
  { kind: "slider", prop: "dim", label: "Dim", min: 0, max: 0.6, step: 0.01, default: FLASHLIGHT_TEXT_DEFAULTS.dim, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `flashlight-text-demo.tsx`. */
export const flashlightTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <FlashlightText as="h2" className="text-center text-4xl font-semibold tracking-[-0.03em] sm:text-5xl" {...changed}>
        Refuse to be boring.
      </FlashlightText>
    );
  },
};
