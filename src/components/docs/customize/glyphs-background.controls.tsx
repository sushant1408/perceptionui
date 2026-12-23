"use client";

import { GLYPHS_BACKGROUND_DEFAULTS, GlyphsBackground } from "@/registry/perception/ui/glyphs-background";
import { BackgroundStage, contentControl } from "./background-stage";
import type { Control, ControlsDef } from "./types";

const code = [{ tag: "GlyphsBackground" }];
const controls: Control[] = [
  { kind: "color", prop: "color", label: "Color", default: GLYPHS_BACKGROUND_DEFAULTS.color, code },
  { kind: "color", prop: "accentColor", label: "Accent color", default: "var(--brand)", code },
  { kind: "slider", prop: "speed", label: "Speed", min: 0, max: 3, step: 0.05, default: GLYPHS_BACKGROUND_DEFAULTS.speed, code },
  { kind: "toggle", prop: "interactive", label: "Follow the pointer", default: GLYPHS_BACKGROUND_DEFAULTS.interactive, code },
  { kind: "slider", prop: "cellSize", label: "Cell size", min: 10, max: 40, step: 1, default: GLYPHS_BACKGROUND_DEFAULTS.cellSize, code },
  { kind: "slider", prop: "density", label: "Density", min: 0, max: 1, step: 0.01, default: GLYPHS_BACKGROUND_DEFAULTS.density, code },
  { kind: "slider", prop: "scale", label: "Scale", min: 0.3, max: 6, step: 0.1, default: GLYPHS_BACKGROUND_DEFAULTS.scale, code },
  { kind: "slider", prop: "scramble", label: "Scramble", min: 0, max: 8, step: 0.1, default: GLYPHS_BACKGROUND_DEFAULTS.scramble, code },
  { kind: "slider", prop: "opacity", label: "Opacity", min: 0.05, max: 1, step: 0.01, default: GLYPHS_BACKGROUND_DEFAULTS.opacity, code },
  { kind: "slider", prop: "pointerRadius", label: "Pointer radius", min: 0, max: 400, step: 10, default: GLYPHS_BACKGROUND_DEFAULTS.pointerRadius, code },
  { kind: "slider", prop: "glow", label: "Glow", min: 0, max: 1, step: 0.05, default: GLYPHS_BACKGROUND_DEFAULTS.glow, code },
  { kind: "select", prop: "characters", label: "Characters", options: [GLYPHS_BACKGROUND_DEFAULTS.characters, "01", "+-*/"], default: GLYPHS_BACKGROUND_DEFAULTS.characters, code },
];

/** The demo with the panel's settings. At defaults it renders exactly `glyphs-background-demo.tsx`. */
export const glyphsBackgroundControls: ControlsDef = {
  controls: [contentControl, ...controls],
  layout: "below",
  render: (values) => {
    const changed = Object.fromEntries(controls.filter((control) => values[control.prop] !== control.default).map((control) => [control.prop, values[control.prop]]));
    return (
      <BackgroundStage content={values.content as boolean}>
        <GlyphsBackground accentColor={values.accentColor as string} {...changed} />
      </BackgroundStage>
    );
  },
};
