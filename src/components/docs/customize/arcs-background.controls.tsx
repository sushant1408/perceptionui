"use client";

import { ARCS_BACKGROUND_DEFAULTS, ArcsBackground } from "@/registry/perception/ui/arcs-background";
import { contentControl, StillStage } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "ArcsBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "ring1Color", label: "Ring 1 color", default: ARCS_BACKGROUND_DEFAULTS.ring1Color, code },
  { kind: "color", prop: "ring2Color", label: "Ring 2 color", default: ARCS_BACKGROUND_DEFAULTS.ring2Color, code },
  { kind: "color", prop: "ring3Color", label: "Ring 3 color", default: ARCS_BACKGROUND_DEFAULTS.ring3Color, code },
  { kind: "color", prop: "ring4Color", label: "Ring 4 color", default: ARCS_BACKGROUND_DEFAULTS.ring4Color, code },
  { kind: "color", prop: "ring5Color", label: "Ring 5 color", default: ARCS_BACKGROUND_DEFAULTS.ring5Color, code },
  { kind: "color", prop: "ring6Color", label: "Ring 6 color", default: ARCS_BACKGROUND_DEFAULTS.ring6Color, code },
  { kind: "color", prop: "backgroundColor", label: "Background color", default: ARCS_BACKGROUND_DEFAULTS.backgroundColor, code },
  { kind: "slider", prop: "originX", label: "Across", min: -0.2, max: 1.2, step: 0.01, default: ARCS_BACKGROUND_DEFAULTS.originX, code },
  { kind: "slider", prop: "originY", label: "Down", min: -0.2, max: 1.2, step: 0.01, default: ARCS_BACKGROUND_DEFAULTS.originY, code },
  { kind: "slider", prop: "ringWidth", label: "Ring width", min: 0.02, max: 0.3, step: 0.01, default: ARCS_BACKGROUND_DEFAULTS.ringWidth, code },
  { kind: "slider", prop: "hollow", label: "Hollow", min: 0, max: 0.8, step: 0.01, default: ARCS_BACKGROUND_DEFAULTS.hollow, code },
  { kind: "toggle", prop: "flipX", label: "Mirror left to right", default: ARCS_BACKGROUND_DEFAULTS.flipX, code },
  { kind: "toggle", prop: "flipY", label: "Upside down", default: ARCS_BACKGROUND_DEFAULTS.flipY, code },
  { kind: "slider", prop: "grain", label: "Grain", min: 0, max: 1, step: 0.05, default: ARCS_BACKGROUND_DEFAULTS.grain, code },
  { kind: "slider", prop: "grainSize", label: "Grain size", min: 0.5, max: 4, step: 0.25, default: ARCS_BACKGROUND_DEFAULTS.grainSize, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `arcs-background-demo.tsx`. */
export const arcsBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <StillStage content={values.content as boolean} place="left">
        <ArcsBackground {...changed} />
      </StillStage>
    );
  },
};
