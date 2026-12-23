"use client";

import { HARP_BACKGROUND_DEFAULTS, HarpBackground } from "@/registry/perception/ui/harp-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "HarpBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: HARP_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: HARP_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Answer the pointer", default: HARP_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "spacing", label: "Spacing", min: 8, max: 140, step: 1, default: HARP_BACKGROUND_DEFAULTS.spacing, code },
  { kind: "slider", prop: "catchDistance", label: "Catch distance", min: 2, max: 90, step: 1, default: HARP_BACKGROUND_DEFAULTS.catchDistance, code },
  { kind: "slider", prop: "tension", label: "Tension", min: 0.02, max: 0.9, step: 0.01, default: HARP_BACKGROUND_DEFAULTS.tension, code },
  { kind: "slider", prop: "damping", label: "Damping", min: 0.1, max: 10, step: 0.1, default: HARP_BACKGROUND_DEFAULTS.damping, code },
  { kind: "slider", prop: "lineWidth", label: "Line width", min: 0.5, max: 6, step: 0.25, default: HARP_BACKGROUND_DEFAULTS.lineWidth, code },
  { kind: "slider", prop: "glow", label: "Glow", min: 0, max: 1, step: 0.05, default: HARP_BACKGROUND_DEFAULTS.glow, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.02, max: 1, step: 0.01, default: HARP_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "wander", label: "Wander", min: 0, max: 3, step: 0.1, default: HARP_BACKGROUND_DEFAULTS.wander, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `harp-background-demo.tsx`. */
export const harpBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <HarpBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
