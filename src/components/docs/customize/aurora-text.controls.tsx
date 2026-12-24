"use client";

import { AURORA_TEXT_DEFAULTS, AuroraText } from "@/registry/perception/ui/aurora-text";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "AuroraText" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: "var(--brand)", code },
  { kind: "slider", prop: "period", label: "Period", min: 2000, max: 20000, step: 500, default: AURORA_TEXT_DEFAULTS.period, code },
  { kind: "slider", prop: "angle", label: "Angle", min: 0, max: 180, step: 5, default: AURORA_TEXT_DEFAULTS.angle, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `aurora-text-demo.tsx`. */
export const auroraTextControls: ControlsDef = {
  controls,
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <AuroraText as="h2" color="var(--brand)" className="text-center text-3xl font-semibold tracking-[-0.03em] sm:text-4xl" {...changed}>
        Refuse to be boring.
      </AuroraText>
    );
  },
};
