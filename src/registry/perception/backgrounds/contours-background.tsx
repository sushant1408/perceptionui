"use client";

import { GLSL_NOISE } from "./kit/glsl-noise";
import { ShaderLayer } from "./kit/shader-layer";

export interface ContoursBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the lines: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the index lines. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast the terrain reshapes, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** The size of the terrain's features: higher is smaller and busier, from 0.4 to 5. @defaultValue 1.2 */
  scale?: number;
  /** How many contour lines span the terrain, from 4 to 40. @defaultValue 22 */
  lines?: number;
  /** The width of a line, in pixels, from 0.5 to 3. @defaultValue 1 */
  lineWidth?: number;
  /** How strong the lines are, from 0.2 to 2. @defaultValue 1 */
  strength?: number;
  /** Every how many lines one is an index line in the accent color, from 1 (none) to 10. @defaultValue 5 */
  indexEvery?: number;
  /** How much wider an index line is, from 1 to 4 times. @defaultValue 1.6 */
  indexWidth?: number;
}

export const CONTOURS_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  scale: 1.2,
  lines: 22,
  lineWidth: 1,
  strength: 1,
  indexEvery: 5,
  indexWidth: 1.6,
} as const;

// Iso-lines of a slowly changing height field, anti-aliased with fwidth.
const CONTOURS_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 u_res; uniform float u_time; uniform float u_dpr;
uniform vec3 u_ink; uniform vec3 u_accent;
uniform float u_scale; uniform float u_levels; uniform float u_width; uniform float u_strength;
uniform float u_every; uniform float u_bold;
out vec4 color;
${GLSL_NOISE}
// Two octaves only: more makes the lines jagged.
float smooth2(vec3 p){return 0.75*snoise(p)+0.25*snoise(p*2.1+vec3(11.0));}
void main(){
  vec2 p = gl_FragCoord.xy / u_res.y * u_scale;
  float z = smooth2(vec3(p * 0.7, u_time)) * 0.5 + 0.5;
  float h = z * u_levels;
  float f = fract(h);
  float d = min(f, 1.0 - f) / fwidth(h);
  float idx = floor(h + 0.5);
  float major = u_every < 1.5 ? 0.0 : 1.0 - step(0.5, mod(idx, u_every));
  float w = u_width * u_dpr * (1.0 + major * (u_bold - 1.0));
  float line = 1.0 - smoothstep(w * 0.5 - 0.5, w * 0.5 + 0.5, d);
  vec3 ink = mix(u_ink, u_accent, major);
  float alpha = clamp(line * mix(0.2, 0.45, major) * u_strength, 0.0, 1.0);
  color = vec4(ink * alpha, alpha);
}`;

/** Topographic contour lines over terrain that slowly reshapes, behind content. */
export function ContoursBackground({
  className,
  color = CONTOURS_BACKGROUND_DEFAULTS.color,
  accentColor = CONTOURS_BACKGROUND_DEFAULTS.accentColor,
  speed = CONTOURS_BACKGROUND_DEFAULTS.speed,
  scale = CONTOURS_BACKGROUND_DEFAULTS.scale,
  lines = CONTOURS_BACKGROUND_DEFAULTS.lines,
  lineWidth = CONTOURS_BACKGROUND_DEFAULTS.lineWidth,
  strength = CONTOURS_BACKGROUND_DEFAULTS.strength,
  indexEvery = CONTOURS_BACKGROUND_DEFAULTS.indexEvery,
  indexWidth = CONTOURS_BACKGROUND_DEFAULTS.indexWidth,
}: ContoursBackgroundProps) {
  return (
    <ShaderLayer
      slot="contours-background"
      className={className}
      fragment={CONTOURS_FRAGMENT}
      rate={0.03}
      speed={speed}
      pointer={false}
      colors={{ color, accentColor }}
      uniforms={(c) => ({
        u_ink: c.color,
        u_accent: c.accent,
        u_scale: scale,
        u_levels: lines,
        u_width: lineWidth,
        u_strength: strength,
        u_every: indexEvery,
        u_bold: indexWidth,
      })}
    />
  );
}
