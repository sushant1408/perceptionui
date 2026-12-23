"use client";

import { CAUSTICS_BACKGROUND_DEFAULTS, CausticsBackground } from "@/registry/perception/ui/caustics-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "CausticsBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: CAUSTICS_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: CAUSTICS_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: CAUSTICS_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "scale", label: "Scale", min: 0.8, max: 14, step: 0.1, default: CAUSTICS_BACKGROUND_DEFAULTS.scale, code },
  { kind: "slider", prop: "wobble", label: "Wobble", min: 0, max: 1.5, step: 0.05, default: CAUSTICS_BACKGROUND_DEFAULTS.wobble, code },
  { kind: "slider", prop: "sharpness", label: "Sharpness", min: 0.2, max: 4, step: 0.05, default: CAUSTICS_BACKGROUND_DEFAULTS.sharpness, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.02, max: 1, step: 0.01, default: CAUSTICS_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "highlight", label: "Highlight", min: 0, max: 1, step: 0.05, default: CAUSTICS_BACKGROUND_DEFAULTS.highlight, code },
  { kind: "slider", prop: "pointerRadius", label: "Pointer radius", min: 0, max: 500, step: 10, default: CAUSTICS_BACKGROUND_DEFAULTS.pointerRadius, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `caustics-background-demo.tsx`. */
export const causticsBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <CausticsBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
