"use client";

import { STRANDS_BACKGROUND_DEFAULTS, StrandsBackground } from "@/registry/perception/ui/strands-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "StrandsBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: STRANDS_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: STRANDS_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: STRANDS_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "strands", label: "Strands", min: 2, max: 160, step: 1, default: STRANDS_BACKGROUND_DEFAULTS.strands, code },
  { kind: "slider", prop: "width", label: "Width", min: 0.02, max: 1, step: 0.01, default: STRANDS_BACKGROUND_DEFAULTS.width, code },
  { kind: "slider", prop: "twist", label: "Twist", min: 0, max: 4, step: 0.05, default: STRANDS_BACKGROUND_DEFAULTS.twist, code },
  { kind: "slider", prop: "fold", label: "Fold", min: 0, max: 1.5, step: 0.05, default: STRANDS_BACKGROUND_DEFAULTS.fold, code },
  { kind: "slider", prop: "wave", label: "Wave", min: 0, max: 0.8, step: 0.01, default: STRANDS_BACKGROUND_DEFAULTS.wave, code },
  { kind: "slider", prop: "lineWidth", label: "Line width", min: 0.25, max: 4, step: 0.25, default: STRANDS_BACKGROUND_DEFAULTS.lineWidth, code },
  { kind: "slider", prop: "angle", label: "Angle", min: -90, max: 90, step: 1, default: STRANDS_BACKGROUND_DEFAULTS.angle, code },
  { kind: "slider", prop: "originY", label: "Origin Y", min: 0, max: 1, step: 0.01, default: STRANDS_BACKGROUND_DEFAULTS.originY, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.01, default: STRANDS_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "highlight", label: "Highlight", min: 0, max: 1, step: 0.05, default: STRANDS_BACKGROUND_DEFAULTS.highlight, code },
  { kind: "slider", prop: "follow", label: "Follow", min: 0, max: 2, step: 0.05, default: STRANDS_BACKGROUND_DEFAULTS.follow, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `strands-background-demo.tsx`. */
export const strandsBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <StrandsBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
