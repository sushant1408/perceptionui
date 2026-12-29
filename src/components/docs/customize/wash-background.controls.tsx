"use client";

import { WASH_BACKGROUND_DEFAULTS, WashBackground } from "@/registry/perception/ui/wash-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "WashBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "firstColor", label: "First color", default: WASH_BACKGROUND_DEFAULTS.firstColor, code },
  { kind: "color", prop: "secondColor", label: "Second color", default: WASH_BACKGROUND_DEFAULTS.secondColor, code },
  { kind: "color", prop: "thirdColor", label: "Third color", default: WASH_BACKGROUND_DEFAULTS.thirdColor, code },
  { kind: "color", prop: "backgroundColor", label: "Background color", default: WASH_BACKGROUND_DEFAULTS.backgroundColor, code },
  { kind: "slider", prop: "size", label: "Size", min: 0.4, max: 2, step: 0.05, default: WASH_BACKGROUND_DEFAULTS.size, code },
  { kind: "slider", prop: "bleed", label: "Bleed", min: 0, max: 1, step: 0.05, default: WASH_BACKGROUND_DEFAULTS.bleed, code },
  { kind: "slider", prop: "rim", label: "Rim", min: 0, max: 1, step: 0.05, default: WASH_BACKGROUND_DEFAULTS.rim, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.01, default: WASH_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "seed", label: "Seed", min: 1, max: 40, step: 1, default: WASH_BACKGROUND_DEFAULTS.seed, code },
  { kind: "toggle", prop: "flipX", label: "Mirror left to right", default: WASH_BACKGROUND_DEFAULTS.flipX, code },
  { kind: "toggle", prop: "flipY", label: "Upside down", default: WASH_BACKGROUND_DEFAULTS.flipY, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: WASH_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: WASH_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `wash-background-demo.tsx`. */
export const washBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean} place="left">
        <WashBackground {...changed} />
      </StillStage>
    );
  },
};
