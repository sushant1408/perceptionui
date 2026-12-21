"use client";

import { CONSTELLATION_BACKGROUND_DEFAULTS, ConstellationBackground } from "@/registry/perception/ui/constellation-background";
import { BackgroundStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "ConstellationBackground" }];
const controls: Control[] = [
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: CONSTELLATION_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: CONSTELLATION_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "points", label: "Points", min: 10, max: 300, step: 5, default: CONSTELLATION_BACKGROUND_DEFAULTS.points, code },
  { kind: "slider", prop: "linkDistance", label: "Link distance", min: 40, max: 260, step: 5, default: CONSTELLATION_BACKGROUND_DEFAULTS.linkDistance, code },
  { kind: "slider", prop: "dotSize", label: "Dot size", min: 0.5, max: 4, step: 0.1, default: CONSTELLATION_BACKGROUND_DEFAULTS.dotSize, code },
  { kind: "slider", prop: "lineWidth", label: "Line width", min: 0.3, max: 2.5, step: 0.1, default: CONSTELLATION_BACKGROUND_DEFAULTS.lineWidth, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.03, max: 0.6, step: 0.01, default: CONSTELLATION_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "pointerRadius", label: "Pointer radius", min: 0, max: 500, step: 10, default: CONSTELLATION_BACKGROUND_DEFAULTS.pointerRadius, code },
  { kind: "slider", prop: "pull", label: "Pull", min: 0, max: 3, step: 0.05, default: CONSTELLATION_BACKGROUND_DEFAULTS.pull, code },
  { kind: "select", prop: "accentColor", label: "Accent", options: ["var(--brand)", "var(--chart-2)", "var(--foreground)"], default: "var(--brand)", code },
];

/** The demo with the panel's settings. At defaults it renders exactly `constellation-background-demo.tsx`. */
export const constellationBackgroundControls: ControlsDef = {
  controls,
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage>
        <ConstellationBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
