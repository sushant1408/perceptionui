"use client";

import { WEAVE_BACKGROUND_DEFAULTS, WeaveBackground } from "@/registry/perception/ui/weave-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "WeaveBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: WEAVE_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: WEAVE_BACKGROUND_DEFAULTS.speed, code },
  { kind: "slider", prop: "tileSize", label: "Tile size", min: 14, max: 160, step: 2, default: WEAVE_BACKGROUND_DEFAULTS.tileSize, code },
  { kind: "slider", prop: "lineWidth", label: "Line width", min: 0.5, max: 14, step: 0.25, default: WEAVE_BACKGROUND_DEFAULTS.lineWidth, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.02, max: 0.8, step: 0.01, default: WEAVE_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "turnRate", label: "Turn rate", min: 0, max: 4, step: 0.1, default: WEAVE_BACKGROUND_DEFAULTS.turnRate, code },
  { kind: "slider", prop: "flow", label: "Flow", min: 0, max: 3, step: 0.05, default: WEAVE_BACKGROUND_DEFAULTS.flow, code },
  { kind: "slider", prop: "pulse", label: "Pulse", min: 0.05, max: 1, step: 0.05, default: WEAVE_BACKGROUND_DEFAULTS.pulse, code },
  { kind: "slider", prop: "glow", label: "Glow", min: 0, max: 1, step: 0.05, default: WEAVE_BACKGROUND_DEFAULTS.glow, code },
  { kind: "slider", prop: "coverage", label: "Coverage", min: 0, max: 1, step: 0.05, default: WEAVE_BACKGROUND_DEFAULTS.coverage, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `weave-background-demo.tsx`. */
export const weaveBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <WeaveBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
