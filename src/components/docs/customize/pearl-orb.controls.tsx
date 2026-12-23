"use client";

import { PEARL_ORB_DEFAULTS, PearlOrb } from "@/registry/perception/ui/pearl-orb";
import { OrbStage } from "./orb-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "PearlOrb" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: PEARL_ORB_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: PEARL_ORB_DEFAULTS.accentColor, code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: PEARL_ORB_DEFAULTS.speed, code },
  { kind: "slider", prop: "wobble", label: "Wobble", min: 0, max: 0.2, step: 0.005, default: PEARL_ORB_DEFAULTS.wobble, code },
  { kind: "slider", prop: "detail", label: "Detail", min: 0.5, max: 5, step: 0.1, default: PEARL_ORB_DEFAULTS.detail, code },
  { kind: "slider", prop: "sheen", label: "Sheen", min: 0, max: 1, step: 0.05, default: PEARL_ORB_DEFAULTS.sheen, code },
  { kind: "slider", prop: "gloss", label: "Gloss", min: 0, max: 2, step: 0.05, default: PEARL_ORB_DEFAULTS.gloss, code },
  { kind: "slider", prop: "follow", label: "Follow the pointer", min: 0, max: 2, step: 0.05, default: PEARL_ORB_DEFAULTS.follow, code },
  { kind: "slider", prop: "swell", label: "Swell", min: 0, max: 0.35, step: 0.01, default: PEARL_ORB_DEFAULTS.swell, code },
  { kind: "slider", prop: "ripple", label: "Ripple", min: 0, max: 0.5, step: 0.01, default: PEARL_ORB_DEFAULTS.ripple, code },
  { kind: "slider", prop: "stir", label: "Stir", min: 0, max: 10, step: 0.1, default: PEARL_ORB_DEFAULTS.stir, code },
  { kind: "slider", prop: "sensitivity", label: "Sensitivity", min: 0.2, max: 3, step: 0.05, default: PEARL_ORB_DEFAULTS.sensitivity, code },
  { kind: "slider", prop: "attack", label: "Attack", min: 5, max: 400, step: 5, default: PEARL_ORB_DEFAULTS.attack, code },
  { kind: "slider", prop: "release", label: "Release", min: 30, max: 1200, step: 10, default: PEARL_ORB_DEFAULTS.release, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `pearl-orb-demo.tsx`. */
export const pearlOrbControls: ControlsDef = {
  controls,
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return <OrbStage>{(hearing) => <PearlOrb className="size-48" {...changed} {...hearing} />}</OrbStage>;
  },
};
