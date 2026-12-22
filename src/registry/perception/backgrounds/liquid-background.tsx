"use client";

import { GLSL_NOISE } from "./kit/glsl-noise";
import { ShaderLayer } from "./kit/shader-layer";

export interface LiquidBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the drops: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the light on their rims. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether the pointer carries one more drop. @defaultValue true */
  interactive?: boolean;
  /** How many drops there are, from 1 to 14. @defaultValue 8 */
  drops?: number;
  /** The size of a drop, as a share of the shorter side, from 0.02 to 0.6. @defaultValue 0.16 */
  dropSize?: number;
  /** How far apart drops start to join, from 0.01 to 0.6. @defaultValue 0.16 */
  blend?: number;
  /** How far the drops travel, from 0 to 1.2. @defaultValue 0.75 */
  roam?: number;
  /** How thick the line around a drop is, in pixels, from 0 to 6. @defaultValue 0.75 */
  rimWidth?: number;
  /** How far the shading reaches in from the rim, from 0.01 to 0.5. @defaultValue 0.09 */
  thickness?: number;
  /** How opaque the drops are, from 0 to 1. @defaultValue 0.16 */
  opacity?: number;
  /** How bright the light on the rims is, from 0 to 1. @defaultValue 0.6 */
  highlight?: number;
  /** The size of the drop under the pointer, in pixels, from 0 to 240. At 0 there is none. @defaultValue 70 */
  pointerSize?: number;
}

export const LIQUID_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  drops: 8,
  dropSize: 0.16,
  blend: 0.16,
  roam: 0.75,
  rimWidth: 0.75,
  thickness: 0.09,
  opacity: 0.16,
  highlight: 0.6,
  pointerSize: 70,
} as const;

// Drops of clear liquid that join when they come close. Bright at the rim and nearly empty inside, so text
// stays readable through them. The pointer carries one more drop.
const LIQUID_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 u_res; uniform float u_time; uniform float u_dpr; uniform vec2 u_pointer; uniform float u_present;
uniform vec3 u_ink; uniform vec3 u_accent;
uniform float u_drops, u_size, u_blend, u_roam, u_rim, u_thick, u_opacity, u_shine, u_pointerSize;
out vec4 color;
${GLSL_NOISE}
// Half a level of noise hides banding in slow gradients.
float grain(){ return (hash(gl_FragCoord.xy) - 0.5) / 255.0; }
float join(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float shape(vec2 p, vec2 span){
  float d = 1e3;
  int count = int(u_drops);
  for (int i = 0; i < 14; i++) {
    if (i >= count) break;
    float k = float(i);
    float s1 = hash(vec2(k, 1.0)), s2 = hash(vec2(k, 2.0)), s3 = hash(vec2(k, 3.0));
    vec2 at = span * u_roam * vec2(sin(u_time * (0.35 + 0.4 * s1) + s2 * 6.28) , cos(u_time * (0.3 + 0.4 * s2) + s3 * 6.28));
    at += span * 0.35 * vec2(s3 - 0.5, s1 - 0.5);
    d = join(d, length(p - at) - u_size * (0.45 + 0.75 * s3), u_blend);
  }
  if (u_present > 0.01 && u_pointerSize > 0.0) {
    vec2 m = (u_pointer - 0.5 * u_res) / min(u_res.x, u_res.y);
    d = join(d, length(p - m) - u_pointerSize * u_dpr / min(u_res.x, u_res.y) * u_present + (1.0 - u_present) * u_blend, u_blend);
  }
  return d;
}
void main(){
  float unit = min(u_res.x, u_res.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / unit;
  vec2 span = 0.5 * u_res / unit;
  float d = shape(p, span);
  float e = 0.004;
  vec2 n = vec2(shape(p + vec2(e, 0.0), span) - d, shape(p + vec2(0.0, e), span) - d) / e;
  float aa = 0.8 / unit;
  float inside = 1.0 - smoothstep(-aa, aa, d);
  float depth = clamp(1.0 + d / u_thick, 0.0, 1.0);
  float glass = pow(depth, 2.4) * u_opacity;
  float w = u_rim * u_dpr / unit;
  float rim = (1.0 - smoothstep(w, w + 1.5 * aa, abs(d + w))) * min(1.0, u_rim * 4.0);
  float lit = smoothstep(0.1, 1.0, dot(normalize(n + 1e-5), normalize(vec2(-0.6, 0.8))));
  float back = smoothstep(0.55, 1.0, dot(normalize(n + 1e-5), normalize(vec2(0.6, -0.8)))) * 0.5;
  float hot = clamp((lit + back) * (rim + pow(depth, 5.0) * 0.45) * u_shine, 0.0, 1.0);
  float body = glass + rim * u_opacity * 0.9;
  float alpha = clamp((body + hot * 0.8) * inside + grain() * inside, 0.0, 1.0);
  color = vec4(mix(u_ink, u_accent, hot / max(hot + body, 1e-3)) * alpha, alpha);
}`;

/** Drops of clear liquid that join and part, with one more under the pointer, behind content. */
export function LiquidBackground({
  className,
  color = LIQUID_BACKGROUND_DEFAULTS.color,
  accentColor = LIQUID_BACKGROUND_DEFAULTS.accentColor,
  speed = LIQUID_BACKGROUND_DEFAULTS.speed,
  interactive = LIQUID_BACKGROUND_DEFAULTS.interactive,
  drops = LIQUID_BACKGROUND_DEFAULTS.drops,
  dropSize = LIQUID_BACKGROUND_DEFAULTS.dropSize,
  blend = LIQUID_BACKGROUND_DEFAULTS.blend,
  roam = LIQUID_BACKGROUND_DEFAULTS.roam,
  rimWidth = LIQUID_BACKGROUND_DEFAULTS.rimWidth,
  thickness = LIQUID_BACKGROUND_DEFAULTS.thickness,
  opacity = LIQUID_BACKGROUND_DEFAULTS.opacity,
  highlight = LIQUID_BACKGROUND_DEFAULTS.highlight,
  pointerSize = LIQUID_BACKGROUND_DEFAULTS.pointerSize,
}: LiquidBackgroundProps) {
  return (
    <ShaderLayer
      slot="liquid-background"
      className={className}
      fragment={LIQUID_FRAGMENT}
      rate={0.5}
      speed={speed}
      pointer={interactive}
      colors={{ color, accentColor }}
      uniforms={(c) => ({
        u_ink: c.color,
        u_accent: c.accent,
        u_drops: drops,
        u_size: dropSize,
        u_blend: blend,
        u_roam: roam,
        u_rim: rimWidth,
        u_thick: thickness,
        u_opacity: opacity,
        u_shine: highlight,
        u_pointerSize: pointerSize,
      })}
    />
  );
}
