"use client";

import { FLOCK_BACKGROUND_DEFAULTS, FlockBackground } from "@/registry/perception/ui/flock-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "FlockBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: FLOCK_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: FLOCK_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: FLOCK_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "birds", label: "Birds", min: 20, max: 1600, step: 10, default: FLOCK_BACKGROUND_DEFAULTS.birds, code },
  { kind: "slider", prop: "birdSize", label: "Bird size", min: 1, max: 16, step: 0.5, default: FLOCK_BACKGROUND_DEFAULTS.birdSize, code },
  { kind: "slider", prop: "sight", label: "Sight", min: 15, max: 120, step: 1, default: FLOCK_BACKGROUND_DEFAULTS.sight, code },
  { kind: "slider", prop: "separation", label: "Separation", min: 2, max: 60, step: 1, default: FLOCK_BACKGROUND_DEFAULTS.separation, code },
  { kind: "slider", prop: "cohesion", label: "Cohesion", min: 0, max: 4, step: 0.1, default: FLOCK_BACKGROUND_DEFAULTS.cohesion, code },
  { kind: "slider", prop: "spread", label: "Spread", min: 0, max: 1.5, step: 0.05, default: FLOCK_BACKGROUND_DEFAULTS.spread, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.02, max: 1, step: 0.01, default: FLOCK_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "accentShare", label: "Accent share", min: 0, max: 1, step: 0.01, default: FLOCK_BACKGROUND_DEFAULTS.accentShare, code },
  { kind: "slider", prop: "pointerRadius", label: "Pointer radius", min: 0, max: 500, step: 10, default: FLOCK_BACKGROUND_DEFAULTS.pointerRadius, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `flock-background-demo.tsx`. */
export const flockBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <FlockBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
