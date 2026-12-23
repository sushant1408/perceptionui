"use client";

import { FIELD_BACKGROUND_DEFAULTS, FieldBackground } from "@/registry/perception/ui/field-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "FieldBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: FIELD_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: FIELD_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: FIELD_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "spacing", label: "Spacing", min: 12, max: 48, step: 1, default: FIELD_BACKGROUND_DEFAULTS.spacing, code },
  { kind: "slider", prop: "dotSize", label: "Dot size", min: 0.5, max: 3, step: 0.1, default: FIELD_BACKGROUND_DEFAULTS.dotSize, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.05, max: 0.6, step: 0.01, default: FIELD_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "pointerRadius", label: "Pointer radius", min: 40, max: 320, step: 10, default: FIELD_BACKGROUND_DEFAULTS.pointerRadius, code },
  { kind: "slider", prop: "lift", label: "Lift", min: 0, max: 3, step: 0.1, default: FIELD_BACKGROUND_DEFAULTS.lift, code },
  { kind: "slider", prop: "rippleSpeed", label: "Ripple speed", min: 0, max: 1200, step: 20, default: FIELD_BACKGROUND_DEFAULTS.rippleSpeed, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `field-background-demo.tsx`. */
export const fieldBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <FieldBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
