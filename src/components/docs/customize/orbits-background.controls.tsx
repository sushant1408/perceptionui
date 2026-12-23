"use client";

import { ORBITS_BACKGROUND_DEFAULTS, OrbitsBackground } from "@/registry/perception/ui/orbits-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "OrbitsBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: ORBITS_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: ORBITS_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: ORBITS_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "rings", label: "Rings", min: 1, max: 20, step: 1, default: ORBITS_BACKGROUND_DEFAULTS.rings, code },
  { kind: "slider", prop: "innerRadius", label: "Inner radius", min: 10, max: 400, step: 5, default: ORBITS_BACKGROUND_DEFAULTS.innerRadius, code },
  { kind: "slider", prop: "ringGap", label: "Ring gap", min: 8, max: 200, step: 2, default: ORBITS_BACKGROUND_DEFAULTS.ringGap, code },
  { kind: "slider", prop: "bodies", label: "Bodies", min: 0, max: 8, step: 1, default: ORBITS_BACKGROUND_DEFAULTS.bodies, code },
  { kind: "slider", prop: "bodySize", label: "Body size", min: 0.5, max: 14, step: 0.25, default: ORBITS_BACKGROUND_DEFAULTS.bodySize, code },
  { kind: "slider", prop: "trail", label: "Trail", min: 0, max: 800, step: 10, default: ORBITS_BACKGROUND_DEFAULTS.trail, code },
  { kind: "slider", prop: "lineWidth", label: "Line width", min: 0.5, max: 4, step: 0.25, default: ORBITS_BACKGROUND_DEFAULTS.lineWidth, code },
  { kind: "slider", prop: "tilt", label: "Tilt", min: 0, max: 0.95, step: 0.01, default: ORBITS_BACKGROUND_DEFAULTS.tilt, code },
  { kind: "slider", prop: "angle", label: "Angle", min: -90, max: 90, step: 1, default: ORBITS_BACKGROUND_DEFAULTS.angle, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.02, max: 1, step: 0.01, default: ORBITS_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "accentShare", label: "Accent share", min: 0, max: 1, step: 0.1, default: ORBITS_BACKGROUND_DEFAULTS.accentShare, code },
  { kind: "slider", prop: "originX", label: "Origin X", min: 0, max: 1, step: 0.01, default: ORBITS_BACKGROUND_DEFAULTS.originX, code },
  { kind: "slider", prop: "originY", label: "Origin Y", min: 0, max: 1, step: 0.01, default: ORBITS_BACKGROUND_DEFAULTS.originY, code },
  { kind: "slider", prop: "parallax", label: "Parallax", min: 0, max: 4, step: 0.1, default: ORBITS_BACKGROUND_DEFAULTS.parallax, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `orbits-background-demo.tsx`. */
export const orbitsBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <OrbitsBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
