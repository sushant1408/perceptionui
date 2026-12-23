"use client";

import { CONTOURS_BACKGROUND_DEFAULTS, ContoursBackground } from "@/registry/perception/ui/contours-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "ContoursBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: CONTOURS_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: CONTOURS_BACKGROUND_DEFAULTS.speed, code },
  { kind: "slider", prop: "scale", label: "Scale", min: 0.4, max: 5, step: 0.1, default: CONTOURS_BACKGROUND_DEFAULTS.scale, code },
  { kind: "slider", prop: "lines", label: "Lines", min: 4, max: 40, step: 1, default: CONTOURS_BACKGROUND_DEFAULTS.lines, code },
  { kind: "slider", prop: "lineWidth", label: "Line width", min: 0.5, max: 3, step: 0.25, default: CONTOURS_BACKGROUND_DEFAULTS.lineWidth, code },
  { kind: "slider", prop: "strength", label: "Strength", min: 0.2, max: 2, step: 0.1, default: CONTOURS_BACKGROUND_DEFAULTS.strength, code },
  { kind: "slider", prop: "indexEvery", label: "Index every", min: 1, max: 10, step: 1, default: CONTOURS_BACKGROUND_DEFAULTS.indexEvery, code },
  { kind: "slider", prop: "indexWidth", label: "Index width", min: 1, max: 4, step: 0.1, default: CONTOURS_BACKGROUND_DEFAULTS.indexWidth, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `contours-background-demo.tsx`. */
export const contoursBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <ContoursBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
