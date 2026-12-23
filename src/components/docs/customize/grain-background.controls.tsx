"use client";

import { GRAIN_BACKGROUND_DEFAULTS, GrainBackground } from "@/registry/perception/ui/grain-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "GrainBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: GRAIN_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "color", prop: "secondaryColor", label: "Secondary color", default: GRAIN_BACKGROUND_DEFAULTS.secondaryColor, code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: GRAIN_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Answer the pointer", default: GRAIN_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "scale", label: "Scale", min: 0.3, max: 5, step: 0.1, default: GRAIN_BACKGROUND_DEFAULTS.scale, code },
  { kind: "slider", prop: "warp", label: "Warp", min: 0, max: 2, step: 0.05, default: GRAIN_BACKGROUND_DEFAULTS.warp, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: GRAIN_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 8, step: 0.5, default: GRAIN_BACKGROUND_DEFAULTS.grainSize, code },
  { kind: "slider", prop: "flicker", label: "Flicker", min: 0, max: 24, step: 1, default: GRAIN_BACKGROUND_DEFAULTS.flicker, code },
  { kind: "slider", prop: "accentShare", label: "Accent share", min: 0, max: 1, step: 0.05, default: GRAIN_BACKGROUND_DEFAULTS.accentShare, code },
  { kind: "slider", prop: "bias", label: "Bias", min: 0, max: 1, step: 0.05, default: GRAIN_BACKGROUND_DEFAULTS.bias, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.02, max: 1, step: 0.01, default: GRAIN_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "pointerRadius", label: "Pointer radius", min: 0, max: 600, step: 10, default: GRAIN_BACKGROUND_DEFAULTS.pointerRadius, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `grain-background-demo.tsx`. */
export const grainBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <GrainBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
