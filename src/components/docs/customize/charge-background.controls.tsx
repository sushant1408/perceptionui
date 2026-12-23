"use client";

import { CHARGE_BACKGROUND_DEFAULTS, ChargeBackground } from "@/registry/perception/ui/charge-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "ChargeBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: CHARGE_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: CHARGE_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Answer the pointer", default: CHARGE_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "pairs", label: "Pairs", min: 1, max: 6, step: 1, default: CHARGE_BACKGROUND_DEFAULTS.pairs, code },
  { kind: "slider", prop: "lines", label: "Lines", min: 4, max: 48, step: 1, default: CHARGE_BACKGROUND_DEFAULTS.lines, code },
  { kind: "slider", prop: "force", label: "Force", min: 0, max: 4, step: 0.05, default: CHARGE_BACKGROUND_DEFAULTS.force, code },
  { kind: "slider", prop: "lineWidth", label: "Line width", min: 0.5, max: 5, step: 0.25, default: CHARGE_BACKGROUND_DEFAULTS.lineWidth, code },
  { kind: "slider", prop: "chargeSize", label: "Charge size", min: 0, max: 24, step: 0.5, default: CHARGE_BACKGROUND_DEFAULTS.chargeSize, code },
  { kind: "slider", prop: "flow", label: "Flow", min: 0, max: 12, step: 0.1, default: CHARGE_BACKGROUND_DEFAULTS.flow, code },
  { kind: "slider", prop: "glow", label: "Glow", min: 0, max: 1, step: 0.05, default: CHARGE_BACKGROUND_DEFAULTS.glow, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.02, max: 1, step: 0.01, default: CHARGE_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "pointerCharge", label: "Pointer charge", min: -2, max: 2, step: 0.1, default: CHARGE_BACKGROUND_DEFAULTS.pointerCharge, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `charge-background-demo.tsx`. */
export const chargeBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <ChargeBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
