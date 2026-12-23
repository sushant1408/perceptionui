"use client";

import { PENDULUM_BACKGROUND_DEFAULTS, PendulumBackground } from "@/registry/perception/ui/pendulum-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "PendulumBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: PENDULUM_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: PENDULUM_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Answer the pointer", default: PENDULUM_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "bobs", label: "Bobs", min: 3, max: 60, step: 1, default: PENDULUM_BACKGROUND_DEFAULTS.bobs, code },
  { kind: "slider", prop: "length", label: "Length", min: 0.2, max: 1.3, step: 0.02, default: PENDULUM_BACKGROUND_DEFAULTS.length, code },
  { kind: "slider", prop: "swing", label: "Swing", min: 1, max: 60, step: 1, default: PENDULUM_BACKGROUND_DEFAULTS.swing, code },
  { kind: "slider", prop: "cycle", label: "Cycle", min: 20, max: 240, step: 5, default: PENDULUM_BACKGROUND_DEFAULTS.cycle, code },
  { kind: "slider", prop: "bobSize", label: "Bob size", min: 1, max: 30, step: 0.5, default: PENDULUM_BACKGROUND_DEFAULTS.bobSize, code },
  { kind: "slider", prop: "trail", label: "Trail", min: 0, max: 1.5, step: 0.05, default: PENDULUM_BACKGROUND_DEFAULTS.trail, code },
  { kind: "slider", prop: "stringOpacity", label: "String opacity", min: 0, max: 1, step: 0.01, default: PENDULUM_BACKGROUND_DEFAULTS.stringOpacity, code },
  { kind: "slider", prop: "accentShare", label: "Accent share", min: 0, max: 1, step: 0.05, default: PENDULUM_BACKGROUND_DEFAULTS.accentShare, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.05, max: 1, step: 0.01, default: PENDULUM_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "pointerRadius", label: "Pointer radius", min: 0, max: 400, step: 10, default: PENDULUM_BACKGROUND_DEFAULTS.pointerRadius, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `pendulum-background-demo.tsx`. */
export const pendulumBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <PendulumBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
