"use client";

import { RIPPLES_BACKGROUND_DEFAULTS, RipplesBackground } from "@/registry/perception/ui/ripples-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "RipplesBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: RIPPLES_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: RIPPLES_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: RIPPLES_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "drops", label: "Drops", min: 1, max: 16, step: 1, default: RIPPLES_BACKGROUND_DEFAULTS.drops, code },
  { kind: "slider", prop: "wavelength", label: "Wavelength", min: 5, max: 120, step: 1, default: RIPPLES_BACKGROUND_DEFAULTS.wavelength, code },
  { kind: "slider", prop: "trainLength", label: "Train length", min: 10, max: 500, step: 10, default: RIPPLES_BACKGROUND_DEFAULTS.trainLength, code },
  { kind: "slider", prop: "reach", label: "Reach", min: 80, max: 1600, step: 20, default: RIPPLES_BACKGROUND_DEFAULTS.reach, code },
  { kind: "slider", prop: "tilt", label: "Tilt", min: 0, max: 0.85, step: 0.01, default: RIPPLES_BACKGROUND_DEFAULTS.tilt, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.01, default: RIPPLES_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "accentShare", label: "Accent share", min: 0, max: 1, step: 0.05, default: RIPPLES_BACKGROUND_DEFAULTS.accentShare, code },
  { kind: "slider", prop: "pointerRadius", label: "Pointer radius", min: 0, max: 500, step: 10, default: RIPPLES_BACKGROUND_DEFAULTS.pointerRadius, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `ripples-background-demo.tsx`. */
export const ripplesBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <RipplesBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
