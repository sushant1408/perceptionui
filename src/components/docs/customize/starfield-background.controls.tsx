"use client";

import { STARFIELD_BACKGROUND_DEFAULTS, StarfieldBackground } from "@/registry/perception/ui/starfield-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "StarfieldBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: STARFIELD_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: STARFIELD_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: STARFIELD_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "stars", label: "Stars", min: 20, max: 2000, step: 10, default: STARFIELD_BACKGROUND_DEFAULTS.stars, code },
  { kind: "slider", prop: "streak", label: "Streak", min: 0, max: 10, step: 0.1, default: STARFIELD_BACKGROUND_DEFAULTS.streak, code },
  { kind: "slider", prop: "starSize", label: "Star size", min: 0.3, max: 4, step: 0.1, default: STARFIELD_BACKGROUND_DEFAULTS.starSize, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.05, max: 1, step: 0.01, default: STARFIELD_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "accentShare", label: "Accent share", min: 0, max: 1, step: 0.01, default: STARFIELD_BACKGROUND_DEFAULTS.accentShare, code },
  { kind: "slider", prop: "originX", label: "Origin X", min: 0, max: 1, step: 0.01, default: STARFIELD_BACKGROUND_DEFAULTS.originX, code },
  { kind: "slider", prop: "originY", label: "Origin Y", min: 0, max: 1, step: 0.01, default: STARFIELD_BACKGROUND_DEFAULTS.originY, code },
  { kind: "slider", prop: "steer", label: "Steer", min: 0, max: 1, step: 0.01, default: STARFIELD_BACKGROUND_DEFAULTS.steer, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `starfield-background-demo.tsx`. */
export const starfieldBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <StarfieldBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
