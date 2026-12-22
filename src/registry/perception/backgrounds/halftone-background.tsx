"use client";

import { GLSL_NOISE } from "./kit/glsl-noise";
import { ShaderLayer } from "./kit/shader-layer";

export interface HalftoneBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the dots: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color dots take under the pointer. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast the pattern drifts, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether dots near the pointer swell and light up. @defaultValue true */
  interactive?: boolean;
  /** The size of one dot's cell, in pixels, from 6 to 40. @defaultValue 12 */
  cellSize?: number;
  /** The largest a dot grows, as a share of its cell, from 0.2 to 0.9. Below 1, so dots never merge into a sheet behind text. @defaultValue 0.62 */
  maxDotSize?: number;
  /** How much of the pattern stays empty, from 0 (none) to 0.8. @defaultValue 0.3 */
  threshold?: number;
  /** The size of the pattern's shapes: higher is smaller and busier, from 0.3 to 5. @defaultValue 1.1 */
  scale?: number;
  /** How sharply dots change size across the pattern, from 0.5 to 4. @defaultValue 1.8 */
  contrast?: number;
  /** How opaque the dots are, from 0.05 to 1. @defaultValue 0.3 */
  opacity?: number;
  /** How far the pointer reaches, in pixels, from 0 to 400. @defaultValue 140 */
  pointerRadius?: number;
  /** How much dots grow under the pointer, from 0 to 0.6. @defaultValue 0.15 */
  swell?: number;
  /** How opaque the dots under the pointer are, from 0 to 1. @defaultValue 0.45 */
  glow?: number;
}

export const HALFTONE_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  cellSize: 12,
  maxDotSize: 0.62,
  threshold: 0.3,
  scale: 1.1,
  contrast: 1.8,
  opacity: 0.3,
  pointerRadius: 140,
  swell: 0.15,
  glow: 0.45,
} as const;

// A print halftone: one dot per cell, sized by drifting noise, swelling and lighting up under the pointer.
const HALFTONE_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 u_res; uniform float u_time; uniform float u_dpr; uniform vec2 u_pointer; uniform float u_present;
uniform vec3 u_ink; uniform vec3 u_accent;
uniform float u_cell; uniform float u_scale; uniform float u_contrast; uniform float u_lens;
uniform float u_size; uniform float u_threshold; uniform float u_swell; uniform float u_opacity; uniform float u_glow;
out vec4 color;
${GLSL_NOISE}
void main(){
  float cell = u_cell * u_dpr;
  vec2 id = floor(gl_FragCoord.xy / cell);
  vec2 center = (id + 0.5) * cell;
  vec2 p = center / u_res.y * u_scale;
  float v = fbm(vec3(p, u_time)) * 0.5 + 0.5;
  v = clamp((v - 0.5) * u_contrast + 0.5, 0.0, 1.0);
  float lens = u_lens > 0.0 ? u_present * exp(-pow(distance(center, u_pointer) / (u_lens * u_dpr), 2.0)) : 0.0;
  v = clamp(v + lens * u_swell, 0.0, 1.0);
  // Dots grow out of nothing, so quiet regions stay empty, and never past u_size of the cell, so there
  // is always a gap between neighbors: the field never closes into a sheet behind text.
  float r = smoothstep(u_threshold, 1.0, v) * u_size * 0.5 * cell;
  float d = distance(gl_FragCoord.xy, center);
  float dot_ = 1.0 - smoothstep(r - 0.75, r + 0.75, d);
  // Only the pointer lights dots in the accent color; the field itself stays neutral.
  float hot = smoothstep(0.25, 0.9, lens);
  vec3 ink = mix(u_ink, u_accent, hot);
  float alpha = dot_ * mix(u_opacity, u_glow, hot);
  color = vec4(ink * alpha, alpha);
}`;

/** Print-style dots that swell and empty as noise drifts past, lighting up under the pointer, behind content. */
export function HalftoneBackground({
  className,
  color = HALFTONE_BACKGROUND_DEFAULTS.color,
  accentColor = HALFTONE_BACKGROUND_DEFAULTS.accentColor,
  speed = HALFTONE_BACKGROUND_DEFAULTS.speed,
  interactive = HALFTONE_BACKGROUND_DEFAULTS.interactive,
  cellSize = HALFTONE_BACKGROUND_DEFAULTS.cellSize,
  maxDotSize = HALFTONE_BACKGROUND_DEFAULTS.maxDotSize,
  threshold = HALFTONE_BACKGROUND_DEFAULTS.threshold,
  scale = HALFTONE_BACKGROUND_DEFAULTS.scale,
  contrast = HALFTONE_BACKGROUND_DEFAULTS.contrast,
  opacity = HALFTONE_BACKGROUND_DEFAULTS.opacity,
  pointerRadius = HALFTONE_BACKGROUND_DEFAULTS.pointerRadius,
  swell = HALFTONE_BACKGROUND_DEFAULTS.swell,
  glow = HALFTONE_BACKGROUND_DEFAULTS.glow,
}: HalftoneBackgroundProps) {
  return (
    <ShaderLayer
      slot="halftone-background"
      className={className}
      fragment={HALFTONE_FRAGMENT}
      rate={0.06}
      speed={speed}
      pointer={interactive}
      colors={{ color, accentColor }}
      uniforms={(c) => ({
        u_ink: c.color,
        u_accent: c.accent,
        u_cell: cellSize,
        u_size: maxDotSize,
        u_threshold: threshold,
        u_scale: scale,
        u_contrast: contrast,
        u_opacity: opacity,
        u_lens: pointerRadius,
        u_swell: swell,
        u_glow: glow,
      })}
    />
  );
}
