"use client";

import { FLUTED_BACKGROUND_DEFAULTS, FlutedBackground } from "@/registry/perception/ui/fluted-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "FlutedBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: FLUTED_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: FLUTED_BACKGROUND_DEFAULTS.speed, code },
  { kind: "slider", prop: "ribWidth", label: "Rib width", min: 8, max: 200, step: 2, default: FLUTED_BACKGROUND_DEFAULTS.ribWidth, code },
  { kind: "slider", prop: "bend", label: "Bend", min: 0, max: 8, step: 0.1, default: FLUTED_BACKGROUND_DEFAULTS.bend, code },
  { kind: "slider", prop: "angle", label: "Angle", min: -90, max: 90, step: 1, default: FLUTED_BACKGROUND_DEFAULTS.angle, code },
  { kind: "slider", prop: "softness", label: "Softness", min: 0.05, max: 1, step: 0.01, default: FLUTED_BACKGROUND_DEFAULTS.softness, code },
  { kind: "slider", prop: "lights", label: "Lights", min: 1, max: 8, step: 1, default: FLUTED_BACKGROUND_DEFAULTS.lights, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.01, default: FLUTED_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "accentShare", label: "Accent share", min: 0, max: 1, step: 0.1, default: FLUTED_BACKGROUND_DEFAULTS.accentShare, code },
  { kind: "slider", prop: "edge", label: "Edge", min: 0, max: 1, step: 0.05, default: FLUTED_BACKGROUND_DEFAULTS.edge, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `fluted-background-demo.tsx`. */
export const flutedBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <FlutedBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
