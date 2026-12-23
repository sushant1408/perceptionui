"use client";

import { QUILL_ORB_DEFAULTS, QuillOrb } from "@/registry/perception/ui/quill-orb";
import { OrbStage } from "./orb-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "QuillOrb" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: QUILL_ORB_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: QUILL_ORB_DEFAULTS.speed, code },
  { kind: "slider", prop: "pins", label: "Pins", min: 40, max: 2000, step: 20, default: QUILL_ORB_DEFAULTS.pins, code },
  { kind: "slider", prop: "spin", label: "Spin", min: -3, max: 3, step: 0.05, default: QUILL_ORB_DEFAULTS.spin, code },
  { kind: "slider", prop: "core", label: "Core", min: 0.05, max: 1, step: 0.01, default: QUILL_ORB_DEFAULTS.core, code },
  { kind: "slider", prop: "length", label: "Length", min: 0, max: 0.9, step: 0.01, default: QUILL_ORB_DEFAULTS.length, code },
  { kind: "slider", prop: "comb", label: "Comb", min: -3, max: 3, step: 0.05, default: QUILL_ORB_DEFAULTS.comb, code },
  { kind: "slider", prop: "headSize", label: "Head size", min: 0, max: 8, step: 0.1, default: QUILL_ORB_DEFAULTS.headSize, code },
  { kind: "slider", prop: "lineWidth", label: "Line width", min: 0.5, max: 4, step: 0.1, default: QUILL_ORB_DEFAULTS.lineWidth, code },
  { kind: "slider", prop: "stemOpacity", label: "Stem opacity", min: 0, max: 1, step: 0.05, default: QUILL_ORB_DEFAULTS.stemOpacity, code },
  { kind: "slider", prop: "tilt", label: "Tilt", min: -90, max: 90, step: 1, default: QUILL_ORB_DEFAULTS.tilt, code },
  { kind: "slider", prop: "rise", label: "Rise", min: 0, max: 1.2, step: 0.01, default: QUILL_ORB_DEFAULTS.rise, code },
  { kind: "slider", prop: "bloom", label: "Bloom", min: 0, max: 3, step: 0.05, default: QUILL_ORB_DEFAULTS.bloom, code },
  { kind: "slider", prop: "glow", label: "Glow", min: 0, max: 3, step: 0.05, default: QUILL_ORB_DEFAULTS.glow, code },
  { kind: "slider", prop: "stir", label: "Stir", min: 0, max: 10, step: 0.1, default: QUILL_ORB_DEFAULTS.stir, code },
  { kind: "slider", prop: "sensitivity", label: "Sensitivity", min: 0.2, max: 3, step: 0.05, default: QUILL_ORB_DEFAULTS.sensitivity, code },
  { kind: "slider", prop: "attack", label: "Attack", min: 5, max: 400, step: 5, default: QUILL_ORB_DEFAULTS.attack, code },
  { kind: "slider", prop: "release", label: "Release", min: 30, max: 1200, step: 10, default: QUILL_ORB_DEFAULTS.release, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `quill-orb-demo.tsx`. */
export const quillOrbControls: ControlsDef = {
  controls,
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return <OrbStage>{(hearing) => <QuillOrb className="size-48" accentColor={values.accentColor as string} {...changed} {...hearing} />}</OrbStage>;
  },
};
