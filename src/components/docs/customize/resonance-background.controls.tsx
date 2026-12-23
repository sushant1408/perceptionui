"use client";

import { RESONANCE_BACKGROUND_DEFAULTS, ResonanceBackground } from "@/registry/perception/ui/resonance-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "ResonanceBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: RESONANCE_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: RESONANCE_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: RESONANCE_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "grains", label: "Grains", min: 20, max: 1200, step: 10, default: RESONANCE_BACKGROUND_DEFAULTS.grains, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 5, step: 0.1, default: RESONANCE_BACKGROUND_DEFAULTS.grainSize, code },
  { kind: "slider", prop: "plateSize", label: "Plate size", min: 0.2, max: 2, step: 0.05, default: RESONANCE_BACKGROUND_DEFAULTS.plateSize, code },
  { kind: "slider", prop: "hold", label: "Hold", min: 2, max: 20, step: 0.5, default: RESONANCE_BACKGROUND_DEFAULTS.hold, code },
  { kind: "slider", prop: "pull", label: "Pull", min: 0, max: 4, step: 0.1, default: RESONANCE_BACKGROUND_DEFAULTS.pull, code },
  { kind: "slider", prop: "shake", label: "Shake", min: 0, max: 4, step: 0.1, default: RESONANCE_BACKGROUND_DEFAULTS.shake, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.01, default: RESONANCE_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "accentShare", label: "Accent share", min: 0, max: 1, step: 0.01, default: RESONANCE_BACKGROUND_DEFAULTS.accentShare, code },
  { kind: "slider", prop: "pointerRadius", label: "Pointer radius", min: 0, max: 500, step: 10, default: RESONANCE_BACKGROUND_DEFAULTS.pointerRadius, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `resonance-background-demo.tsx`. */
export const resonanceBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <ResonanceBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
