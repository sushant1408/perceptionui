"use client";

import { SPOOL_ORB_DEFAULTS, SpoolOrb } from "@/registry/perception/ui/spool-orb";
import { OrbStage } from "./orb-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "SpoolOrb" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: SPOOL_ORB_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: SPOOL_ORB_DEFAULTS.speed, code },
  { kind: "slider", prop: "lines", label: "Lines", min: 4, max: 80, step: 1, default: SPOOL_ORB_DEFAULTS.lines, code },
  { kind: "slider", prop: "lineWidth", label: "Line width", min: 0.5, max: 5, step: 0.25, default: SPOOL_ORB_DEFAULTS.lineWidth, code },
  { kind: "slider", prop: "sway", label: "Sway", min: 0, max: 0.4, step: 0.01, default: SPOOL_ORB_DEFAULTS.sway, code },
  { kind: "slider", prop: "tilt", label: "Tilt", min: -90, max: 90, step: 1, default: SPOOL_ORB_DEFAULTS.tilt, code },
  { kind: "slider", prop: "angle", label: "Angle", min: -90, max: 90, step: 1, default: SPOOL_ORB_DEFAULTS.angle, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0, max: 1, step: 0.05, default: SPOOL_ORB_DEFAULTS.opacity, code },
  { kind: "slider", prop: "backOpacity", label: "Back opacity", min: 0, max: 1, step: 0.01, default: SPOOL_ORB_DEFAULTS.backOpacity, code },
  { kind: "slider", prop: "waves", label: "Waves", min: 1, max: 16, step: 1, default: SPOOL_ORB_DEFAULTS.waves, code },
  { kind: "slider", prop: "pluck", label: "Pluck", min: 0, max: 1, step: 0.01, default: SPOOL_ORB_DEFAULTS.pluck, code },
  { kind: "slider", prop: "glow", label: "Glow", min: 0, max: 3, step: 0.05, default: SPOOL_ORB_DEFAULTS.glow, code },
  { kind: "slider", prop: "stir", label: "Stir", min: 0, max: 12, step: 0.1, default: SPOOL_ORB_DEFAULTS.stir, code },
  { kind: "slider", prop: "sensitivity", label: "Sensitivity", min: 0.2, max: 3, step: 0.05, default: SPOOL_ORB_DEFAULTS.sensitivity, code },
  { kind: "slider", prop: "attack", label: "Attack", min: 5, max: 400, step: 5, default: SPOOL_ORB_DEFAULTS.attack, code },
  { kind: "slider", prop: "release", label: "Release", min: 30, max: 1200, step: 10, default: SPOOL_ORB_DEFAULTS.release, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `spool-orb-demo.tsx`. */
export const spoolOrbControls: ControlsDef = {
  controls,
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return <OrbStage>{(hearing) => <SpoolOrb className="size-48" accentColor={values.accentColor as string} {...changed} {...hearing} />}</OrbStage>;
  },
};
