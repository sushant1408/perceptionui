"use client";

import { SPHERE_BACKGROUND_DEFAULTS, SphereBackground } from "@/registry/perception/ui/sphere-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "SphereBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: SPHERE_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: SPHERE_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: SPHERE_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "points", label: "Points", min: 50, max: 4000, step: 50, default: SPHERE_BACKGROUND_DEFAULTS.points, code },
  { kind: "slider", prop: "radius", label: "Radius", min: 0.1, max: 1.4, step: 0.01, default: SPHERE_BACKGROUND_DEFAULTS.radius, code },
  { kind: "slider", prop: "dotSize", label: "Dot size", min: 0.3, max: 5, step: 0.1, default: SPHERE_BACKGROUND_DEFAULTS.dotSize, code },
  { kind: "slider", prop: "tilt", label: "Tilt", min: -90, max: 90, step: 1, default: SPHERE_BACKGROUND_DEFAULTS.tilt, code },
  { kind: "slider", prop: "perspective", label: "Perspective", min: 0, max: 1.5, step: 0.05, default: SPHERE_BACKGROUND_DEFAULTS.perspective, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.01, default: SPHERE_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "backOpacity", label: "Back opacity", min: 0, max: 1, step: 0.01, default: SPHERE_BACKGROUND_DEFAULTS.backOpacity, code },
  { kind: "slider", prop: "bandWidth", label: "Band width", min: 0, max: 1, step: 0.01, default: SPHERE_BACKGROUND_DEFAULTS.bandWidth, code },
  { kind: "slider", prop: "glow", label: "Glow", min: 0, max: 1, step: 0.05, default: SPHERE_BACKGROUND_DEFAULTS.glow, code },
  { kind: "slider", prop: "originX", label: "Origin X", min: 0, max: 1, step: 0.01, default: SPHERE_BACKGROUND_DEFAULTS.originX, code },
  { kind: "slider", prop: "originY", label: "Origin Y", min: 0, max: 1.4, step: 0.01, default: SPHERE_BACKGROUND_DEFAULTS.originY, code },
  { kind: "slider", prop: "follow", label: "Follow", min: 0, max: 1, step: 0.05, default: SPHERE_BACKGROUND_DEFAULTS.follow, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `sphere-background-demo.tsx`. */
export const sphereBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <SphereBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
