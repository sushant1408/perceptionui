"use client";

import { ROSETTE_BACKGROUND_DEFAULTS, RosetteBackground } from "@/registry/perception/ui/rosette-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "RosetteBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "accentColor", label: "Accent color", default: ROSETTE_BACKGROUND_DEFAULTS.accentColor, code },
  { kind: "color", prop: "secondaryColor", label: "Secondary color", default: ROSETTE_BACKGROUND_DEFAULTS.secondaryColor, code },
  { kind: "color", prop: "backgroundColor", label: "Background color", default: ROSETTE_BACKGROUND_DEFAULTS.backgroundColor, code },
  { kind: "slider", prop: "petals", label: "Petals", min: 6, max: 90, step: 1, default: ROSETTE_BACKGROUND_DEFAULTS.petals, code },
  { kind: "slider", prop: "roundness", label: "Roundness", min: 0.05, max: 1, step: 0.01, default: ROSETTE_BACKGROUND_DEFAULTS.roundness, code },
  { kind: "slider", prop: "lineWidth", label: "Line width", min: 0.25, max: 4, step: 0.25, default: ROSETTE_BACKGROUND_DEFAULTS.lineWidth, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.01, default: ROSETTE_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "size", label: "Size", min: 0.3, max: 3, step: 0.05, default: ROSETTE_BACKGROUND_DEFAULTS.size, code },
  { kind: "slider", prop: "originX", label: "Across", min: -0.2, max: 1.2, step: 0.01, default: ROSETTE_BACKGROUND_DEFAULTS.originX, code },
  { kind: "slider", prop: "originY", label: "Down", min: -0.2, max: 1.2, step: 0.01, default: ROSETTE_BACKGROUND_DEFAULTS.originY, code },
  { kind: "toggle", prop: "flipX", label: "Mirror left to right", default: ROSETTE_BACKGROUND_DEFAULTS.flipX, code },
  { kind: "toggle", prop: "flipY", label: "Upside down", default: ROSETTE_BACKGROUND_DEFAULTS.flipY, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: ROSETTE_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: ROSETTE_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `rosette-background-demo.tsx`. */
export const rosetteBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean} place="left">
        <RosetteBackground {...changed} />
      </StillStage>
    );
  },
};
