"use client";

import { SLICE_ORB_DEFAULTS, SliceOrb } from "@/registry/perception/ui/slice-orb";
import { OrbStage } from "./orb-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "SliceOrb" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: SLICE_ORB_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: SLICE_ORB_DEFAULTS.accentColor, code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: SLICE_ORB_DEFAULTS.speed, code },
  { kind: "slider", prop: "bars", label: "Bars", min: 1, max: 24, step: 1, default: SLICE_ORB_DEFAULTS.bars, code },
  { kind: "slider", prop: "gap", label: "Gap", min: 0, max: 16, step: 0.5, default: SLICE_ORB_DEFAULTS.gap, code },
  { kind: "slider", prop: "drift", label: "Drift", min: 0, max: 0.4, step: 0.01, default: SLICE_ORB_DEFAULTS.drift, code },
  { kind: "slider", prop: "lag", label: "Lag", min: 0, max: 3.1, step: 0.05, default: SLICE_ORB_DEFAULTS.lag, code },
  { kind: "slider", prop: "angle", label: "Angle", min: -90, max: 90, step: 1, default: SLICE_ORB_DEFAULTS.angle, code },
  { kind: "slider", prop: "echo", label: "Echo", min: 0, max: 2, step: 0.05, default: SLICE_ORB_DEFAULTS.echo, code },
  { kind: "slider", prop: "echoOpacity", label: "Echo opacity", min: 0, max: 1, step: 0.05, default: SLICE_ORB_DEFAULTS.echoOpacity, code },
  { kind: "slider", prop: "slide", label: "Slide", min: 0, max: 1, step: 0.01, default: SLICE_ORB_DEFAULTS.slide, code },
  { kind: "slider", prop: "swell", label: "Swell", min: 0, max: 0.3, step: 0.01, default: SLICE_ORB_DEFAULTS.swell, code },
  { kind: "slider", prop: "sensitivity", label: "Sensitivity", min: 0.2, max: 3, step: 0.05, default: SLICE_ORB_DEFAULTS.sensitivity, code },
  { kind: "slider", prop: "attack", label: "Attack", min: 5, max: 400, step: 5, default: SLICE_ORB_DEFAULTS.attack, code },
  { kind: "slider", prop: "release", label: "Release", min: 30, max: 1200, step: 10, default: SLICE_ORB_DEFAULTS.release, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `slice-orb-demo.tsx`. */
export const sliceOrbControls: ControlsDef = {
  controls,
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return <OrbStage>{(hearing) => <SliceOrb className="size-48" {...changed} {...hearing} />}</OrbStage>;
  },
};
