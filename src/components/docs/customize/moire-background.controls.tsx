"use client";

import { MOIRE_BACKGROUND_DEFAULTS, MoireBackground } from "@/registry/perception/ui/moire-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "MoireBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: MOIRE_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: MOIRE_BACKGROUND_DEFAULTS.speed, code },
  { kind: "slider", prop: "ringGap", label: "Ring gap", min: 4, max: 60, step: 0.5, default: MOIRE_BACKGROUND_DEFAULTS.ringGap, code },
  { kind: "slider", prop: "ratio", label: "Ratio", min: 0.8, max: 1.25, step: 0.005, default: MOIRE_BACKGROUND_DEFAULTS.ratio, code },
  { kind: "slider", prop: "lineWidth", label: "Line width", min: 0.5, max: 6, step: 0.1, default: MOIRE_BACKGROUND_DEFAULTS.lineWidth, code },
  { kind: "slider", prop: "drift", label: "Drift", min: 0, max: 0.8, step: 0.01, default: MOIRE_BACKGROUND_DEFAULTS.drift, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 0.8, step: 0.01, default: MOIRE_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "highlight", label: "Highlight", min: 0, max: 1, step: 0.01, default: MOIRE_BACKGROUND_DEFAULTS.highlight, code },
  { kind: "slider", prop: "contrast", label: "Contrast", min: 0.5, max: 8, step: 0.1, default: MOIRE_BACKGROUND_DEFAULTS.contrast, code },
  { kind: "slider", prop: "reach", label: "Reach", min: 0.2, max: 2, step: 0.05, default: MOIRE_BACKGROUND_DEFAULTS.reach, code },
  { kind: "slider", prop: "follow", label: "Follow", min: 0, max: 1, step: 0.05, default: MOIRE_BACKGROUND_DEFAULTS.follow, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `moire-background-demo.tsx`. */
export const moireBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <MoireBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
