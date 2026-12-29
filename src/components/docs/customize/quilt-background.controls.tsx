"use client";

import { QUILT_BACKGROUND_DEFAULTS, QuiltBackground } from "@/registry/perception/ui/quilt-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "QuiltBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "shape1Color", label: "Shape 1 color", default: QUILT_BACKGROUND_DEFAULTS.shape1Color, code },
  { kind: "color", prop: "shape2Color", label: "Shape 2 color", default: QUILT_BACKGROUND_DEFAULTS.shape2Color, code },
  { kind: "color", prop: "shape3Color", label: "Shape 3 color", default: QUILT_BACKGROUND_DEFAULTS.shape3Color, code },
  { kind: "color", prop: "shape4Color", label: "Shape 4 color", default: QUILT_BACKGROUND_DEFAULTS.shape4Color, code },
  { kind: "color", prop: "shape5Color", label: "Shape 5 color", default: QUILT_BACKGROUND_DEFAULTS.shape5Color, code },
  { kind: "color", prop: "backgroundColor", label: "Background color", default: QUILT_BACKGROUND_DEFAULTS.backgroundColor, code },
  { kind: "slider", prop: "patchSize", label: "Patch size", min: 24, max: 240, step: 2, default: QUILT_BACKGROUND_DEFAULTS.patchSize, code },
  { kind: "slider", prop: "reach", label: "Reach", min: 1, max: 16, step: 0.5, default: QUILT_BACKGROUND_DEFAULTS.reach, code },
  { kind: "slider", prop: "seed", label: "Seed", min: 1, max: 40, step: 1, default: QUILT_BACKGROUND_DEFAULTS.seed, code },
  { kind: "toggle", prop: "flipX", label: "Mirror left to right", default: QUILT_BACKGROUND_DEFAULTS.flipX, code },
  { kind: "toggle", prop: "flipY", label: "Upside down", default: QUILT_BACKGROUND_DEFAULTS.flipY, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: QUILT_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: QUILT_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `quilt-background-demo.tsx`. */
export const quiltBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean} place="left">
        <QuiltBackground {...changed} />
      </StillStage>
    );
  },
};
