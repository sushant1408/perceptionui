"use client";

import { COMPASS_BACKGROUND_DEFAULTS, CompassBackground } from "@/registry/perception/ui/compass-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "CompassBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: COMPASS_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: COMPASS_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: COMPASS_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "spacing", label: "Spacing", min: 12, max: 100, step: 1, default: COMPASS_BACKGROUND_DEFAULTS.spacing, code },
  { kind: "slider", prop: "needleLength", label: "Needle length", min: 3, max: 80, step: 1, default: COMPASS_BACKGROUND_DEFAULTS.needleLength, code },
  { kind: "slider", prop: "lineWidth", label: "Line width", min: 0.5, max: 6, step: 0.25, default: COMPASS_BACKGROUND_DEFAULTS.lineWidth, code },
  { kind: "slider", prop: "magnet", label: "Magnet", min: 0.02, max: 1.5, step: 0.01, default: COMPASS_BACKGROUND_DEFAULTS.magnet, code },
  { kind: "slider", prop: "stiffness", label: "Stiffness", min: 1, max: 20, step: 0.5, default: COMPASS_BACKGROUND_DEFAULTS.stiffness, code },
  { kind: "slider", prop: "damping", label: "Damping", min: 0.05, max: 1.2, step: 0.05, default: COMPASS_BACKGROUND_DEFAULTS.damping, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.01, default: COMPASS_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "glow", label: "Glow", min: 0, max: 1, step: 0.05, default: COMPASS_BACKGROUND_DEFAULTS.glow, code },
  { kind: "slider", prop: "pointerRadius", label: "Pointer radius", min: 0, max: 600, step: 10, default: COMPASS_BACKGROUND_DEFAULTS.pointerRadius, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `compass-background-demo.tsx`. */
export const compassBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <CompassBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
