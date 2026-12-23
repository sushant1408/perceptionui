"use client";

import { FLOW_BACKGROUND_DEFAULTS, FlowBackground } from "@/registry/perception/ui/flow-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "FlowBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: FLOW_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: FLOW_BACKGROUND_DEFAULTS.speed, code },
  { kind: "slider", prop: "particles", label: "Particles", min: 100, max: 3000, step: 50, default: FLOW_BACKGROUND_DEFAULTS.particles, code },
  { kind: "slider", prop: "turbulence", label: "Turbulence", min: 0.3, max: 5, step: 0.1, default: FLOW_BACKGROUND_DEFAULTS.turbulence, code },
  { kind: "slider", prop: "trail", label: "Trail", min: 4, max: 160, step: 1, default: FLOW_BACKGROUND_DEFAULTS.trail, code },
  { kind: "slider", prop: "lineWidth", label: "Line width", min: 0.5, max: 3, step: 0.1, default: FLOW_BACKGROUND_DEFAULTS.lineWidth, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.05, max: 1, step: 0.01, default: FLOW_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "accentShare", label: "Accent share", min: 0, max: 1, step: 0.025, default: FLOW_BACKGROUND_DEFAULTS.accentShare, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `flow-background-demo.tsx`. */
export const flowBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <FlowBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
