"use client";

import { GLSL_NOISE } from "./kit/glsl-noise";
import { ShaderLayer } from "./kit/shader-layer";

export interface PixelsBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the cells: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the accent cells and the cells the pointer lights. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast the cells change, as a multiple of their natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether the pointer lights cells around it. @defaultValue true */
  interactive?: boolean;
  /** The size of one cell, in pixels, from 6 to 48. @defaultValue 16 */
  cellSize?: number;
  /** The gap between cells, in pixels, from 0 to 16. @defaultValue 3 */
  gap?: number;
  /** The corner radius of a cell, in pixels, from 0 to 24. @defaultValue 2 */
  cornerRadius?: number;
  /** How many cells are on, from 0 to 1. @defaultValue 0.32 */
  density?: number;
  /** The size of the regions that switch together: higher is smaller, from 0.3 to 6. @defaultValue 1.4 */
  scale?: number;
  /** How opaque a cell that is on is, from 0.02 to 0.6. @defaultValue 0.12 */
  opacity?: number;
  /** The share of cells that are on and take the accent color, from 0 to 0.2. @defaultValue 0.02 */
  accentShare?: number;
  /** How far the pointer reaches, in pixels, from 0 to 400. @defaultValue 110 */
  pointerRadius?: number;
  /** How opaque accent cells are, from 0 to 1. @defaultValue 0.35 */
  glow?: number;
}

export const PIXELS_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  cellSize: 16,
  gap: 3,
  cornerRadius: 2,
  density: 0.32,
  scale: 1.4,
  opacity: 0.12,
  accentShare: 0.02,
  pointerRadius: 110,
  glow: 0.35,
} as const;

// Square cells switching on and off as slow noise passes over them, like a display dissolving.
const PIXELS_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 u_res; uniform float u_time; uniform float u_dpr; uniform vec2 u_pointer; uniform float u_present;
uniform vec3 u_ink; uniform vec3 u_accent;
uniform float u_cell; uniform float u_gap; uniform float u_round; uniform float u_density;
uniform float u_scale; uniform float u_opacity; uniform float u_lens; uniform float u_glow; uniform float u_share;
out vec4 color;
${GLSL_NOISE}
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void main(){
  float cell = u_cell * u_dpr;
  vec2 id = floor(gl_FragCoord.xy / cell);
  vec2 center = (id + 0.5) * cell;
  vec2 p = center / u_res.y * u_scale;
  float n = snoise(vec3(p, u_time)) * 0.5 + 0.5;
  // Each cell gets its own threshold, so a region's edge frays into single pixels instead of a clean line.
  float jitter = hash(id) * 0.18;
  float on = step(1.0 - u_density, n - jitter + 0.09);
  float lens = u_lens > 0.0 ? u_present * exp(-pow(distance(center, u_pointer) / (u_lens * u_dpr), 2.0)) : 0.0;
  // Under the pointer only some cells light, picked by hash, so it reads as a sparkle, never a solid patch.
  float lit = step(0.5, lens) * step(0.55, hash(id + 7.0));
  float accent = on * step(1.0 - u_share, hash(id + 31.0));
  float half_ = max(0.0, (cell - u_gap * u_dpr) * 0.5);
  float d = box(gl_FragCoord.xy - center, vec2(half_), min(u_round * u_dpr, half_));
  float shape = 1.0 - smoothstep(-0.75, 0.75, d);
  float hot = max(lit, accent);
  float alpha = shape * max(max(on * u_opacity, lit * u_glow), accent * u_glow);
  vec3 ink = mix(u_ink, u_accent, hot);
  color = vec4(ink * alpha, alpha);
}`;

/** A grid of square cells switching on and off as slow noise passes, sparkling under the pointer, behind content. */
export function PixelsBackground({
  className,
  color = PIXELS_BACKGROUND_DEFAULTS.color,
  accentColor = PIXELS_BACKGROUND_DEFAULTS.accentColor,
  speed = PIXELS_BACKGROUND_DEFAULTS.speed,
  interactive = PIXELS_BACKGROUND_DEFAULTS.interactive,
  cellSize = PIXELS_BACKGROUND_DEFAULTS.cellSize,
  gap = PIXELS_BACKGROUND_DEFAULTS.gap,
  cornerRadius = PIXELS_BACKGROUND_DEFAULTS.cornerRadius,
  density = PIXELS_BACKGROUND_DEFAULTS.density,
  scale = PIXELS_BACKGROUND_DEFAULTS.scale,
  opacity = PIXELS_BACKGROUND_DEFAULTS.opacity,
  accentShare = PIXELS_BACKGROUND_DEFAULTS.accentShare,
  pointerRadius = PIXELS_BACKGROUND_DEFAULTS.pointerRadius,
  glow = PIXELS_BACKGROUND_DEFAULTS.glow,
}: PixelsBackgroundProps) {
  return (
    <ShaderLayer
      slot="pixels-background"
      className={className}
      fragment={PIXELS_FRAGMENT}
      rate={0.08}
      speed={speed}
      pointer={interactive}
      colors={{ color, accentColor }}
      uniforms={(c) => ({
        u_ink: c.color,
        u_accent: c.accent,
        u_cell: cellSize,
        u_gap: gap,
        u_round: cornerRadius,
        u_density: density,
        u_scale: scale,
        u_opacity: opacity,
        u_share: accentShare,
        u_lens: pointerRadius,
        u_glow: glow,
      })}
    />
  );
}
