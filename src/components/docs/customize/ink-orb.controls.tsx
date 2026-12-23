"use client";

import { INK_ORB_DEFAULTS, InkOrb } from "@/registry/perception/ui/ink-orb";
import { OrbStage } from "./orb-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "InkOrb" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: INK_ORB_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: INK_ORB_DEFAULTS.accentColor, code },
  { kind: "color", prop: "glassColor", label: "Glass color", default: INK_ORB_DEFAULTS.glassColor, code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: INK_ORB_DEFAULTS.speed, code },
  { kind: "slider", prop: "scale", label: "Scale", min: 0.5, max: 5, step: 0.1, default: INK_ORB_DEFAULTS.scale, code },
  { kind: "slider", prop: "swirl", label: "Swirl", min: 0, max: 6, step: 0.1, default: INK_ORB_DEFAULTS.swirl, code },
  { kind: "slider", prop: "density", label: "Density", min: 0.5, max: 24, step: 0.25, default: INK_ORB_DEFAULTS.density, code },
  { kind: "slider", prop: "clarity", label: "Clarity", min: 0.2, max: 1, step: 0.01, default: INK_ORB_DEFAULTS.clarity, code },
  { kind: "slider", prop: "softness", label: "Softness", min: 0.02, max: 1, step: 0.01, default: INK_ORB_DEFAULTS.softness, code },
  { kind: "slider", prop: "glass", label: "Glass", min: 0, max: 2, step: 0.05, default: INK_ORB_DEFAULTS.glass, code },
  { kind: "slider", prop: "swell", label: "Swell", min: 0, max: 0.35, step: 0.01, default: INK_ORB_DEFAULTS.swell, code },
  { kind: "slider", prop: "plume", label: "Plume", min: 0, max: 2, step: 0.05, default: INK_ORB_DEFAULTS.plume, code },
  { kind: "slider", prop: "stir", label: "Stir", min: 0, max: 20, step: 0.1, default: INK_ORB_DEFAULTS.stir, code },
  { kind: "slider", prop: "sensitivity", label: "Sensitivity", min: 0.2, max: 3, step: 0.05, default: INK_ORB_DEFAULTS.sensitivity, code },
  { kind: "slider", prop: "attack", label: "Attack", min: 5, max: 400, step: 5, default: INK_ORB_DEFAULTS.attack, code },
  { kind: "slider", prop: "release", label: "Release", min: 30, max: 1200, step: 10, default: INK_ORB_DEFAULTS.release, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `ink-orb-demo.tsx`. */
export const inkOrbControls: ControlsDef = {
  controls,
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return <OrbStage>{(hearing) => <InkOrb className="size-48" {...changed} {...hearing} />}</OrbStage>;
  },
};
