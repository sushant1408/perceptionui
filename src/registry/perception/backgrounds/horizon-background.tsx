"use client";

import { ShaderLayer } from "./kit/shader-layer";

export interface HorizonBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the grid: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the light on the horizon. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast the floor glides toward you, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** The height of the horizon, as a share of the height from the bottom, from 0.1 to 0.9. @defaultValue 0.36 */
  horizon?: number;
  /** The size of a grid square, from 0.3 to 4. @defaultValue 1 */
  gridSize?: number;
  /** The width of a grid line, in pixels, from 0.5 to 4. @defaultValue 1 */
  lineWidth?: number;
  /** How opaque the grid is, from 0.05 to 1. @defaultValue 0.35 */
  opacity?: number;
  /** How fast the grid fades into the distance, from 0 (none) to 5. @defaultValue 1.2 */
  fog?: number;
  /** How high the eye sits above the floor, from 0.2 to 3. @defaultValue 1 */
  cameraHeight?: number;
  /** How much the far edge bends down, like a planet's curve, from 0 to 4. @defaultValue 0 */
  curve?: number;
  /** How strong the light on the horizon is, from 0 to 1. @defaultValue 0.12 */
  glow?: number;
}

export const HORIZON_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  horizon: 0.36,
  gridSize: 1,
  lineWidth: 1,
  opacity: 0.35,
  fog: 1.2,
  cameraHeight: 1,
  curve: 0,
  glow: 0.12,
} as const;

// A grid floor in perspective, gliding toward the viewer into a softly lit horizon. Layers are
// composited premultiplied: the glow, then the grid over it, then the grid's lit band.
const HORIZON_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 u_res; uniform float u_time;
uniform vec3 u_ink; uniform vec3 u_accent;
uniform float u_horizon; uniform float u_cell; uniform float u_width; uniform float u_opacity;
uniform float u_fog; uniform float u_glow; uniform float u_height; uniform float u_curve;
out vec4 color;
float grid(float v, float w){ float f = fwidth(v); float d = abs(fract(v - 0.5) - 0.5); return 1.0 - smoothstep(0.0, f * w, d); }
vec4 over(vec4 top, vec4 under){ return top + under * (1.0 - top.a); }
void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  float h = u_horizon;
  // Squared by multiplying: GLSL leaves the power of a negative base undefined, and below the horizon it is.
  float bd = (uv.y - h) / 0.06;
  float hd = (uv.y - h) / 0.22;
  float band = exp(-bd * bd);
  float halo = exp(-hd * hd) * 0.35;
  float g = clamp((band * 0.5 + halo) * u_glow, 0.0, 1.0);
  vec4 c = vec4(u_accent * g, g);
  if (uv.y < h) {
    float below = h - uv.y;
    float z = u_height / below;
    float x = (uv.x - 0.5) * u_res.x / u_res.y * z;
    // Bending the far edge down reads as a planet's curve, and keeps long rows from looking ruled.
    float zz = z + x * x * u_curve * 0.02;
    float lines = max(grid(x / u_cell * 10.0, u_width), grid((zz + u_time) / u_cell * 10.0, u_width));
    float fade = exp(-z * u_fog * 0.08) * smoothstep(0.0, 0.03, below);
    float la = clamp(lines * fade * u_opacity, 0.0, 1.0);
    c = over(vec4(u_ink * la, la), c);
    float ba = clamp(lines * band * u_glow * 0.8, 0.0, 1.0);
    c = over(vec4(u_accent * ba, ba), c);
  }
  color = c;
}`;

/** A grid floor gliding toward the viewer into a softly lit horizon, behind content. */
export function HorizonBackground({
  className,
  color = HORIZON_BACKGROUND_DEFAULTS.color,
  accentColor = HORIZON_BACKGROUND_DEFAULTS.accentColor,
  speed = HORIZON_BACKGROUND_DEFAULTS.speed,
  horizon = HORIZON_BACKGROUND_DEFAULTS.horizon,
  gridSize = HORIZON_BACKGROUND_DEFAULTS.gridSize,
  lineWidth = HORIZON_BACKGROUND_DEFAULTS.lineWidth,
  opacity = HORIZON_BACKGROUND_DEFAULTS.opacity,
  fog = HORIZON_BACKGROUND_DEFAULTS.fog,
  cameraHeight = HORIZON_BACKGROUND_DEFAULTS.cameraHeight,
  curve = HORIZON_BACKGROUND_DEFAULTS.curve,
  glow = HORIZON_BACKGROUND_DEFAULTS.glow,
}: HorizonBackgroundProps) {
  return (
    <ShaderLayer
      slot="horizon-background"
      className={className}
      fragment={HORIZON_FRAGMENT}
      rate={0.6}
      speed={speed}
      pointer={false}
      colors={{ color, accentColor }}
      uniforms={(c) => ({
        u_ink: c.color,
        u_accent: c.accent,
        u_horizon: horizon,
        u_cell: gridSize,
        u_width: lineWidth,
        u_opacity: opacity,
        u_fog: fog,
        u_height: cameraHeight,
        u_curve: curve,
        u_glow: glow,
      })}
    />
  );
}
