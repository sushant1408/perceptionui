"use client";

import { ENGRAVE_BACKGROUND_DEFAULTS, EngraveBackground } from "@/registry/perception/ui/engrave-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "EngraveBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: ENGRAVE_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: ENGRAVE_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Answer the pointer", default: ENGRAVE_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "lineGap", label: "Line gap", min: 4, max: 40, step: 0.5, default: ENGRAVE_BACKGROUND_DEFAULTS.lineGap, code },
  { kind: "slider", prop: "thinWidth", label: "Thin width", min: 0.02, max: 0.6, step: 0.01, default: ENGRAVE_BACKGROUND_DEFAULTS.thinWidth, code },
  { kind: "slider", prop: "thickWidth", label: "Thick width", min: 0.05, max: 1, step: 0.01, default: ENGRAVE_BACKGROUND_DEFAULTS.thickWidth, code },
  { kind: "slider", prop: "bend", label: "Bend", min: 0, max: 260, step: 2, default: ENGRAVE_BACKGROUND_DEFAULTS.bend, code },
  { kind: "slider", prop: "scale", label: "Scale", min: 0.2, max: 5, step: 0.1, default: ENGRAVE_BACKGROUND_DEFAULTS.scale, code },
  { kind: "slider", prop: "relief", label: "Relief", min: 0, max: 3, step: 0.05, default: ENGRAVE_BACKGROUND_DEFAULTS.relief, code },
  { kind: "slider", prop: "lightAngle", label: "Light angle", min: -180, max: 180, step: 1, default: ENGRAVE_BACKGROUND_DEFAULTS.lightAngle, code },
  { kind: "slider", prop: "angle", label: "Angle", min: -90, max: 90, step: 1, default: ENGRAVE_BACKGROUND_DEFAULTS.angle, code },
  { kind: "slider", prop: "crosshatch", label: "Crosshatch", min: 0, max: 1, step: 0.05, default: ENGRAVE_BACKGROUND_DEFAULTS.crosshatch, code },
  { kind: "slider", prop: "highlight", label: "Highlight", min: 0, max: 1, step: 0.05, default: ENGRAVE_BACKGROUND_DEFAULTS.highlight, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.02, max: 1, step: 0.01, default: ENGRAVE_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "pointerRadius", label: "Pointer radius", min: 0, max: 500, step: 10, default: ENGRAVE_BACKGROUND_DEFAULTS.pointerRadius, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `engrave-background-demo.tsx`. */
export const engraveBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <EngraveBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
