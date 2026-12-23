"use client";

import { HORIZON_BACKGROUND_DEFAULTS, HorizonBackground } from "@/registry/perception/ui/horizon-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "HorizonBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: HORIZON_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: HORIZON_BACKGROUND_DEFAULTS.speed, code },
  { kind: "slider", prop: "horizon", label: "Horizon", min: 0.1, max: 0.9, step: 0.01, default: HORIZON_BACKGROUND_DEFAULTS.horizon, code },
  { kind: "slider", prop: "gridSize", label: "Grid size", min: 0.3, max: 4, step: 0.1, default: HORIZON_BACKGROUND_DEFAULTS.gridSize, code },
  { kind: "slider", prop: "lineWidth", label: "Line width", min: 0.5, max: 4, step: 0.25, default: HORIZON_BACKGROUND_DEFAULTS.lineWidth, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.05, max: 1, step: 0.01, default: HORIZON_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "fog", label: "Fog", min: 0, max: 5, step: 0.1, default: HORIZON_BACKGROUND_DEFAULTS.fog, code },
  { kind: "slider", prop: "cameraHeight", label: "Camera height", min: 0.2, max: 3, step: 0.1, default: HORIZON_BACKGROUND_DEFAULTS.cameraHeight, code },
  { kind: "slider", prop: "curve", label: "Curve", min: 0, max: 4, step: 0.1, default: HORIZON_BACKGROUND_DEFAULTS.curve, code },
  { kind: "slider", prop: "glow", label: "Glow", min: 0, max: 1, step: 0.01, default: HORIZON_BACKGROUND_DEFAULTS.glow, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `horizon-background-demo.tsx`. */
export const horizonBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <HorizonBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
