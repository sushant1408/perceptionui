"use client";

import { RAYS_BACKGROUND_DEFAULTS, RaysBackground } from "@/registry/perception/ui/rays-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "RaysBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: RAYS_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: RAYS_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: RAYS_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "originX", label: "Origin X", min: -0.2, max: 1.2, step: 0.01, default: RAYS_BACKGROUND_DEFAULTS.originX, code },
  { kind: "slider", prop: "originY", label: "Origin Y", min: 0, max: 1, step: 0.01, default: RAYS_BACKGROUND_DEFAULTS.originY, code },
  { kind: "slider", prop: "angle", label: "Angle", min: -80, max: 80, step: 1, default: RAYS_BACKGROUND_DEFAULTS.angle, code },
  { kind: "slider", prop: "spread", label: "Spread", min: 10, max: 180, step: 1, default: RAYS_BACKGROUND_DEFAULTS.spread, code },
  { kind: "slider", prop: "rays", label: "Rays", min: 0.5, max: 20, step: 0.1, default: RAYS_BACKGROUND_DEFAULTS.rays, code },
  { kind: "slider", prop: "length", label: "Length", min: 0.2, max: 4, step: 0.05, default: RAYS_BACKGROUND_DEFAULTS.length, code },
  { kind: "slider", prop: "softness", label: "Softness", min: 0.02, max: 1, step: 0.01, default: RAYS_BACKGROUND_DEFAULTS.softness, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.01, default: RAYS_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "highlight", label: "Highlight", min: 0, max: 1, step: 0.05, default: RAYS_BACKGROUND_DEFAULTS.highlight, code },
  { kind: "slider", prop: "lean", label: "Lean", min: 0, max: 1, step: 0.01, default: RAYS_BACKGROUND_DEFAULTS.lean, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `rays-background-demo.tsx`. */
export const raysBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <RaysBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
