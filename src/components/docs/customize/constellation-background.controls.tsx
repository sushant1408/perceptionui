"use client";

import { CONSTELLATION_BACKGROUND_DEFAULTS, ConstellationBackground } from "@/registry/perception/ui/constellation-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "ConstellationBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: CONSTELLATION_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: CONSTELLATION_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: CONSTELLATION_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "points", label: "Points", min: 10, max: 300, step: 5, default: CONSTELLATION_BACKGROUND_DEFAULTS.points, code },
  { kind: "slider", prop: "linkDistance", label: "Link distance", min: 40, max: 260, step: 5, default: CONSTELLATION_BACKGROUND_DEFAULTS.linkDistance, code },
  { kind: "slider", prop: "dotSize", label: "Dot size", min: 0.5, max: 4, step: 0.1, default: CONSTELLATION_BACKGROUND_DEFAULTS.dotSize, code },
  { kind: "slider", prop: "lineWidth", label: "Line width", min: 0.3, max: 2.5, step: 0.1, default: CONSTELLATION_BACKGROUND_DEFAULTS.lineWidth, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.03, max: 0.6, step: 0.01, default: CONSTELLATION_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "pointerRadius", label: "Pointer radius", min: 0, max: 500, step: 10, default: CONSTELLATION_BACKGROUND_DEFAULTS.pointerRadius, code },
  { kind: "slider", prop: "pull", label: "Pull", min: 0, max: 3, step: 0.05, default: CONSTELLATION_BACKGROUND_DEFAULTS.pull, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `constellation-background-demo.tsx`. */
export const constellationBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <ConstellationBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
