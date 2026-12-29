"use client";

import { ECLIPSE_BACKGROUND_DEFAULTS, EclipseBackground } from "@/registry/perception/ui/eclipse-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "EclipseBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "accentColor", label: "Accent color", default: ECLIPSE_BACKGROUND_DEFAULTS.accentColor, code },
  { kind: "color", prop: "backgroundColor", label: "Background color", default: ECLIPSE_BACKGROUND_DEFAULTS.backgroundColor, code },
  { kind: "slider", prop: "originX", label: "Across", min: 0, max: 1, step: 0.01, default: ECLIPSE_BACKGROUND_DEFAULTS.originX, code },
  { kind: "slider", prop: "originY", label: "Down", min: 0, max: 1, step: 0.01, default: ECLIPSE_BACKGROUND_DEFAULTS.originY, code },
  { kind: "slider", prop: "angle", label: "Angle", min: -180, max: 180, step: 1, default: ECLIPSE_BACKGROUND_DEFAULTS.angle, code },
  { kind: "slider", prop: "radius", label: "Radius", min: 0.4, max: 2, step: 0.01, default: ECLIPSE_BACKGROUND_DEFAULTS.radius, code },
  { kind: "slider", prop: "glow", label: "Glow", min: 0.05, max: 0.8, step: 0.01, default: ECLIPSE_BACKGROUND_DEFAULTS.glow, code },
  { kind: "toggle", prop: "flipY", label: "Upside down", default: ECLIPSE_BACKGROUND_DEFAULTS.flipY, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: ECLIPSE_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: ECLIPSE_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `eclipse-background-demo.tsx`. */
export const eclipseBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean} place="top">
        <EclipseBackground {...changed} />
      </StillStage>
    );
  },
};
