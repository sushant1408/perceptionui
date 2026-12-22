"use client";

import { GLSL_NOISE } from "./kit/glsl-noise";
import { ShaderLayer } from "./kit/shader-layer";

export interface MoireBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the rings between the shapes: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the rings where the shapes appear. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** The distance between rings, in pixels, from 4 to 60. @defaultValue 9 */
  ringGap?: number;
  /** How the second set of rings is spaced against the first, from 0.8 to 1.25: 1 is the same. Further from 1 makes more, smaller shapes. @defaultValue 1.02 */
  ratio?: number;
  /** How thick the rings are, in pixels, from 0.5 to 6. @defaultValue 1 */
  lineWidth?: number;
  /** How far the centers wander, as a share of the shorter side, from 0 to 0.8. @defaultValue 0.1 */
  drift?: number;
  /** How opaque the rings are between the shapes, from 0 to 0.8. @defaultValue 0.05 */
  opacity?: number;
  /** How opaque the rings are inside the shapes, from 0 to 1. @defaultValue 0.34 */
  highlight?: number;
  /** How sharply the shapes stand out from the rest, from 0.5 to 8. @defaultValue 2.5 */
  contrast?: number;
  /** How far the rings reach before they fade, as a share of the way to the corners, from 0.2 to 2. @defaultValue 1.05 */
  reach?: number;
  /** How strongly one center follows the pointer, from 0 to 1. At 0 it ignores the pointer. @defaultValue 0 */
  follow?: number;
}

export const MOIRE_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  ringGap: 9,
  ratio: 1.02,
  lineWidth: 1,
  drift: 0.1,
  opacity: 0.05,
  highlight: 0.34,
  contrast: 2.5,
  reach: 1.05,
  follow: 0,
} as const;

// Two sets of rings on centers that circle each other. Where their gaps line up the lines strengthen, so
// large slow shapes sweep through very fine ones.
const MOIRE_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 u_res; uniform float u_time; uniform float u_dpr; uniform vec2 u_pointer; uniform float u_present;
uniform vec3 u_ink; uniform vec3 u_accent;
uniform float u_gap, u_ratio, u_line, u_drift, u_opacity, u_bands, u_contrast, u_reach, u_follow;
out vec4 color;
${GLSL_NOISE}
void main(){
  vec2 mid = 0.5 * u_res;
  float s = min(u_res.x, u_res.y) * u_drift;
  vec2 a = mid + s * vec2(cos(u_time), sin(u_time * 0.83));
  vec2 b = mid - s * vec2(cos(u_time * 0.91 + 0.4), sin(u_time * 1.07));
  if (u_pointer.x > -9999.0) b = mix(b, clamp(u_pointer, vec2(0.0), u_res), u_follow * u_present);
  float gap = u_gap * u_dpr;
  float one = distance(gl_FragCoord.xy, a) / gap;
  float two = distance(gl_FragCoord.xy, b) / (gap * u_ratio);
  float px = abs(fract(one) - 0.5) * gap;
  float w = u_line * u_dpr * 0.5;
  float line = 1.0 - smoothstep(w - 0.7, w + 0.7, px);
  float beat = pow(0.5 + 0.5 * cos(6.2831853 * (one - two)), u_contrast);
  float d = distance(gl_FragCoord.xy, mid) / length(mid);
  float edge = 1.0 - smoothstep(u_reach * 0.4, u_reach, d);
  float alpha = line * mix(u_opacity, u_bands, beat) * edge;
  color = vec4(mix(u_ink, u_accent, beat) * alpha, alpha);
}`;

/** Fine rings on two drifting centers; where they line up, large slow shapes appear, behind content. */
export function MoireBackground({
  className,
  color = MOIRE_BACKGROUND_DEFAULTS.color,
  accentColor = MOIRE_BACKGROUND_DEFAULTS.accentColor,
  speed = MOIRE_BACKGROUND_DEFAULTS.speed,
  ringGap = MOIRE_BACKGROUND_DEFAULTS.ringGap,
  ratio = MOIRE_BACKGROUND_DEFAULTS.ratio,
  lineWidth = MOIRE_BACKGROUND_DEFAULTS.lineWidth,
  drift = MOIRE_BACKGROUND_DEFAULTS.drift,
  opacity = MOIRE_BACKGROUND_DEFAULTS.opacity,
  highlight = MOIRE_BACKGROUND_DEFAULTS.highlight,
  contrast = MOIRE_BACKGROUND_DEFAULTS.contrast,
  reach = MOIRE_BACKGROUND_DEFAULTS.reach,
  follow = MOIRE_BACKGROUND_DEFAULTS.follow,
}: MoireBackgroundProps) {
  return (
    <ShaderLayer
      slot="moire-background"
      className={className}
      fragment={MOIRE_FRAGMENT}
      rate={0.14}
      speed={speed}
      pointer={follow > 0}
      colors={{ color, accentColor }}
      uniforms={(c) => ({
        u_ink: c.color,
        u_accent: c.accent,
        u_gap: ringGap,
        u_ratio: ratio,
        u_line: lineWidth,
        u_drift: drift,
        u_opacity: opacity,
        u_bands: highlight,
        u_contrast: contrast,
        u_reach: reach,
        u_follow: follow,
      })}
    />
  );
}
