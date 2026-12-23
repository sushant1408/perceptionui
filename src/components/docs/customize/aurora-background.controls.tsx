"use client";

import { AURORA_BACKGROUND_DEFAULTS, AuroraBackground } from "@/registry/perception/ui/aurora-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "AuroraBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "color", prop: "secondaryColor", label: "Secondary color", default: AURORA_BACKGROUND_DEFAULTS.secondaryColor, code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: AURORA_BACKGROUND_DEFAULTS.speed, code },
  { kind: "slider", prop: "scale", label: "Scale", min: 0.5, max: 4, step: 0.05, default: AURORA_BACKGROUND_DEFAULTS.scale, code },
  { kind: "slider", prop: "warp", label: "Warp", min: 0, max: 4, step: 0.1, default: AURORA_BACKGROUND_DEFAULTS.warp, code },
  { kind: "slider", prop: "intensity", label: "Intensity", min: 0, max: 1, step: 0.05, default: AURORA_BACKGROUND_DEFAULTS.intensity, code },
  { kind: "slider", prop: "reach", label: "Reach", min: 0.2, max: 1, step: 0.05, default: AURORA_BACKGROUND_DEFAULTS.reach, code },
  { kind: "slider", prop: "softness", label: "Softness", min: 0.05, max: 1, step: 0.05, default: AURORA_BACKGROUND_DEFAULTS.softness, code },
  { kind: "slider", prop: "stretch", label: "Stretch", min: 0.5, max: 4, step: 0.1, default: AURORA_BACKGROUND_DEFAULTS.stretch, code },
  { kind: "slider", prop: "balance", label: "Balance", min: -1, max: 1, step: 0.05, default: AURORA_BACKGROUND_DEFAULTS.balance, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `aurora-background-demo.tsx`. */
export const auroraBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <AuroraBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
