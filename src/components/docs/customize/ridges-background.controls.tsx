"use client";

import { RIDGES_BACKGROUND_DEFAULTS, RidgesBackground } from "@/registry/perception/ui/ridges-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "RidgesBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "farColor", label: "Far color", default: RIDGES_BACKGROUND_DEFAULTS.farColor, code },
  { kind: "color", prop: "nearColor", label: "Near color", default: RIDGES_BACKGROUND_DEFAULTS.nearColor, code },
  { kind: "color", prop: "backgroundColor", label: "Background color", default: RIDGES_BACKGROUND_DEFAULTS.backgroundColor, code },
  { kind: "slider", prop: "ridges", label: "Ridges", min: 2, max: 12, step: 1, default: RIDGES_BACKGROUND_DEFAULTS.ridges, code },
  { kind: "slider", prop: "height", label: "Height", min: 0.2, max: 1, step: 0.01, default: RIDGES_BACKGROUND_DEFAULTS.height, code },
  { kind: "slider", prop: "roughness", label: "Roughness", min: 0, max: 1, step: 0.05, default: RIDGES_BACKGROUND_DEFAULTS.roughness, code },
  { kind: "slider", prop: "haze", label: "Haze", min: 0, max: 1, step: 0.05, default: RIDGES_BACKGROUND_DEFAULTS.haze, code },
  { kind: "slider", prop: "seed", label: "Seed", min: 1, max: 40, step: 1, default: RIDGES_BACKGROUND_DEFAULTS.seed, code },
  { kind: "toggle", prop: "flipX", label: "Mirror left to right", default: RIDGES_BACKGROUND_DEFAULTS.flipX, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: RIDGES_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: RIDGES_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `ridges-background-demo.tsx`. */
export const ridgesBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean} place="top">
        <RidgesBackground {...changed} />
      </StillStage>
    );
  },
};
