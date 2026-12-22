"use client";

import { GLSL_NOISE } from "./kit/glsl-noise";
import { ShaderLayer } from "./kit/shader-layer";

export interface FlutedBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of most of the lights: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the rest of the lights. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** How wide a rib is, in pixels, from 8 to 200. @defaultValue 44 */
  ribWidth?: number;
  /** How strongly each rib bends the light behind it, from 0 to 8. At 0 the glass is flat. @defaultValue 2.4 */
  bend?: number;
  /** The direction the ribs run, in degrees, from -90 to 90: 0 is upright. @defaultValue 0 */
  angle?: number;
  /** How large and soft the lights are, from 0.05 to 1. @defaultValue 0.28 */
  softness?: number;
  /** How many lights there are, from 1 to 8. @defaultValue 5 */
  lights?: number;
  /** How opaque the lights are, from 0 to 1. @defaultValue 0.22 */
  opacity?: number;
  /** The share of lights in the accent color, from 0 to 1. @defaultValue 0.2 */
  accentShare?: number;
  /** How strongly the edges of the ribs show, from 0 to 1. @defaultValue 0.6 */
  edge?: number;
}

export const FLUTED_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  ribWidth: 44,
  bend: 2.4,
  angle: 0,
  softness: 0.28,
  lights: 5,
  opacity: 0.22,
  accentShare: 0.2,
  edge: 0.6,
} as const;

// Ribbed glass in front of slow soft lights. Each rib is a small lens, so it repeats a squeezed slice of
// whatever is behind it, and the lights break into bands.
const FLUTED_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 u_res; uniform float u_time; uniform float u_dpr;
uniform vec3 u_ink; uniform vec3 u_accent;
uniform float u_rib, u_bend, u_angle, u_soft, u_lights, u_opacity, u_accents, u_edge;
out vec4 color;
${GLSL_NOISE}
// Half a level of noise hides banding in slow gradients.
float grain(){ return (hash(gl_FragCoord.xy) - 0.5) / 255.0; }
vec2 lights(vec2 p, float aspect){
  vec2 sum = vec2(0.0);
  int count = int(u_lights);
  for (int i = 0; i < 8; i++) {
    if (i >= count) break;
    float k = float(i);
    vec2 at = vec2(sin(u_time * (0.5 + 0.13 * k) + k * 2.4) * aspect * 0.62, cos(u_time * (0.41 + 0.11 * k) + k * 1.7) * 0.42);
    vec2 d = (p - at) * vec2(1.0, 0.62);
    float glow = exp(-dot(d, d) / (u_soft * u_soft));
    float isAccent = step(k + 0.5, u_lights * u_accents);
    sum += glow * vec2(1.0 - isAccent, isAccent);
  }
  return sum;
}
void main(){
  float a = radians(u_angle);
  mat2 turn = mat2(cos(a), -sin(a), sin(a), cos(a));
  vec2 px = turn * (gl_FragCoord.xy - 0.5 * u_res);
  float rib = u_rib * u_dpr;
  float f = fract(px.x / rib) - 0.5;
  // Steeper toward the rib's edges, the way a half-round bead bends light.
  float lens = f * (1.0 + 2.2 * f * f * 4.0);
  vec2 bent = transpose(turn) * vec2(px.x - lens * rib * u_bend, px.y);
  float unit = min(u_res.x, u_res.y);
  vec2 l = lights(bent / unit, u_res.x / unit);
  // One lit shoulder and one shaded one on every rib.
  float shoulder = smoothstep(0.1, 0.5, f) * 0.55 - smoothstep(0.1, 0.5, -f) * 0.35;
  float body = (l.x + l.y) * (1.0 + shoulder * u_edge * 1.4);
  float seam = (1.0 - smoothstep(0.0, 1.4 * u_dpr / rib, 0.5 - abs(f))) * u_edge * 0.1;
  float alpha = clamp(body * u_opacity + seam + grain(), 0.0, 1.0);
  color = vec4(mix(u_ink, u_accent, l.y / max(l.x + l.y, 1e-3)) * alpha, alpha);
}`;

/** Slow, soft lights seen through ribbed glass, behind content. */
export function FlutedBackground({
  className,
  color = FLUTED_BACKGROUND_DEFAULTS.color,
  accentColor = FLUTED_BACKGROUND_DEFAULTS.accentColor,
  speed = FLUTED_BACKGROUND_DEFAULTS.speed,
  ribWidth = FLUTED_BACKGROUND_DEFAULTS.ribWidth,
  bend = FLUTED_BACKGROUND_DEFAULTS.bend,
  angle = FLUTED_BACKGROUND_DEFAULTS.angle,
  softness = FLUTED_BACKGROUND_DEFAULTS.softness,
  lights = FLUTED_BACKGROUND_DEFAULTS.lights,
  opacity = FLUTED_BACKGROUND_DEFAULTS.opacity,
  accentShare = FLUTED_BACKGROUND_DEFAULTS.accentShare,
  edge = FLUTED_BACKGROUND_DEFAULTS.edge,
}: FlutedBackgroundProps) {
  return (
    <ShaderLayer
      slot="fluted-background"
      className={className}
      fragment={FLUTED_FRAGMENT}
      rate={0.3}
      speed={speed}
      pointer={false}
      colors={{ color, accentColor }}
      uniforms={(c) => ({
        u_ink: c.color,
        u_accent: c.accent,
        u_rib: ribWidth,
        u_bend: bend,
        u_angle: angle,
        u_soft: softness,
        u_lights: lights,
        u_opacity: opacity,
        u_accents: accentShare,
        u_edge: edge,
      })}
    />
  );
}
