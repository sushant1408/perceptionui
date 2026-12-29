"use client";

import { SWEEP_BACKGROUND_DEFAULTS, SweepBackground } from "@/registry/perception/ui/sweep-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "SweepBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "accentColor", label: "Accent color", default: SWEEP_BACKGROUND_DEFAULTS.accentColor, code },
  { kind: "color", prop: "edgeColor", label: "Edge color", default: SWEEP_BACKGROUND_DEFAULTS.edgeColor, code },
  { kind: "color", prop: "backgroundColor", label: "Background color", default: SWEEP_BACKGROUND_DEFAULTS.backgroundColor, code },
  { kind: "slider", prop: "originX", label: "Across", min: -0.2, max: 1.2, step: 0.01, default: SWEEP_BACKGROUND_DEFAULTS.originX, code },
  { kind: "slider", prop: "originY", label: "Down", min: -0.2, max: 1.2, step: 0.01, default: SWEEP_BACKGROUND_DEFAULTS.originY, code },
  { kind: "slider", prop: "angle", label: "Angle", min: -180, max: 180, step: 1, default: SWEEP_BACKGROUND_DEFAULTS.angle, code },
  { kind: "slider", prop: "spread", label: "Spread", min: 30, max: 360, step: 1, default: SWEEP_BACKGROUND_DEFAULTS.spread, code },
  { kind: "toggle", prop: "flipX", label: "Mirror left to right", default: SWEEP_BACKGROUND_DEFAULTS.flipX, code },
  { kind: "toggle", prop: "flipY", label: "Upside down", default: SWEEP_BACKGROUND_DEFAULTS.flipY, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: SWEEP_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: SWEEP_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `sweep-background-demo.tsx`. */
export const sweepBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean} place="left">
        <SweepBackground {...changed} />
      </StillStage>
    );
  },
};
