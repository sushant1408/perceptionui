"use client";

import { GLSL_NOISE } from "./kit/glsl-noise";
import { ShaderLayer } from "./kit/shader-layer";

export interface SilkBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the cloth: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the sheen along the folds. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** How much cloth is in view, from 0.4 to 5: higher shows more, smaller folds. @defaultValue 1.6 */
  scale?: number;
  /** How closely the folds are packed, from 0.5 to 16. @defaultValue 5 */
  folds?: number;
  /** How far the folds wander from straight, from 0 to 3. @defaultValue 0.7 */
  warp?: number;
  /** How deep the folds look, from 0 to 4. @defaultValue 1 */
  depth?: number;
  /** The direction the folds run, in degrees, from -90 to 90. @defaultValue 32 */
  angle?: number;
  /** How opaque the cloth is, from 0 to 0.8. @defaultValue 0.26 */
  opacity?: number;
  /** How bright the sheen is, from 0 to 1. @defaultValue 0.32 */
  highlight?: number;
  /** How tight the sheen is, from 0 to 1: higher is a thinner line. @defaultValue 0.6 */
  gloss?: number;
}

export const SILK_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  scale: 1.6,
  folds: 5,
  warp: 0.7,
  depth: 1,
  angle: 32,
  opacity: 0.26,
  highlight: 0.32,
  gloss: 0.6,
} as const;

// Folds of cloth: a height field of warped waves, lit from one side, with a sheen along the crests.
const SILK_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 u_res; uniform float u_time;
uniform vec3 u_ink; uniform vec3 u_accent;
uniform float u_scale, u_folds, u_warp, u_depth, u_angle, u_opacity, u_sheen, u_gloss;
out vec4 color;
${GLSL_NOISE}
// Half a level of noise hides banding in slow gradients.
float grain(){ return (hash(gl_FragCoord.xy) - 0.5) / 255.0; }
// Rounded ridges with tight valleys between them, the way gathered cloth falls.
float ridge(float x){ float s = 0.5 + 0.5 * sin(x); return 1.0 - pow(max(1.0 - s, 0.0), 1.7); }
float cloth(vec2 p){
  float t = u_time;
  vec2 w = vec2(snoise(vec3(p * 0.32, t)), snoise(vec3(p * 0.32 + vec2(4.7, 2.1), t * 0.8)));
  vec2 q = p + w * u_warp;
  float slow = snoise(vec3(q.x * 0.5, q.y * 0.18, t * 0.7));
  float x = q.x * u_folds + slow * 1.6;
  return ridge(x) * 0.62 + ridge(x * 0.43 + q.y * 0.5 + 1.0) * 0.55 + ridge(x * 2.1 - q.y * 0.35) * 0.09;
}
void main(){
  float a = radians(u_angle);
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y) * u_scale;
  p = mat2(cos(a), -sin(a), sin(a), cos(a)) * p;
  float e = 0.006;
  float h = cloth(p);
  vec2 g = vec2(cloth(p + vec2(e, 0.0)) - h, cloth(p + vec2(0.0, e)) - h) / e;
  vec3 n = normalize(vec3(-g * u_depth * 0.6, 1.0));
  vec3 l = normalize(vec3(-0.65, 0.45, 0.62));
  float diffuse = max(dot(n, l), 0.0);
  float spec = pow(max(dot(n, normalize(l + vec3(0.0, 0.0, 1.0))), 0.0), mix(12.0, 220.0, u_gloss));
  float body = pow(diffuse, 1.6) * u_opacity;
  float sheen = spec * u_sheen;
  float alpha = clamp(body + sheen + grain(), 0.0, 1.0);
  color = vec4((u_ink * body + u_accent * sheen) / max(body + sheen, 1e-4) * alpha, alpha);
}`;

/** Slow folds of cloth, lit from one side, with a thin sheen along the creases, behind content. */
export function SilkBackground({
  className,
  color = SILK_BACKGROUND_DEFAULTS.color,
  accentColor = SILK_BACKGROUND_DEFAULTS.accentColor,
  speed = SILK_BACKGROUND_DEFAULTS.speed,
  scale = SILK_BACKGROUND_DEFAULTS.scale,
  folds = SILK_BACKGROUND_DEFAULTS.folds,
  warp = SILK_BACKGROUND_DEFAULTS.warp,
  depth = SILK_BACKGROUND_DEFAULTS.depth,
  angle = SILK_BACKGROUND_DEFAULTS.angle,
  opacity = SILK_BACKGROUND_DEFAULTS.opacity,
  highlight = SILK_BACKGROUND_DEFAULTS.highlight,
  gloss = SILK_BACKGROUND_DEFAULTS.gloss,
}: SilkBackgroundProps) {
  return (
    <ShaderLayer
      slot="silk-background"
      className={className}
      fragment={SILK_FRAGMENT}
      rate={0.05}
      speed={speed}
      pointer={false}
      colors={{ color, accentColor }}
      uniforms={(c) => ({
        u_ink: c.color,
        u_accent: c.accent,
        u_scale: scale,
        u_folds: folds,
        u_warp: warp,
        u_depth: depth,
        u_angle: angle,
        u_opacity: opacity,
        u_sheen: highlight,
        u_gloss: gloss,
      })}
    />
  );
}
