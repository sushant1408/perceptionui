"use client";

import { GLSL_NOISE } from "./kit/glsl-noise";
import { ShaderLayer } from "./kit/shader-layer";

export interface AuroraBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** Not used by Aurora, which draws only in its two accent colors. Kept so every background takes the same color props. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The first color of the light: any CSS color. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** The second color the light shifts into. @defaultValue "var(--chart-2)" */
  secondaryColor?: string;
  /** How fast the light drifts, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** The size of the light's shapes: higher is smaller and busier, from 0.5 to 4. @defaultValue 1.2 */
  scale?: number;
  /** How much the light folds over itself, from 0 to 4. @defaultValue 1.6 */
  warp?: number;
  /** How strong the light is, from 0 to 1. @defaultValue 0.6 */
  intensity?: number;
  /** How far down from the top the light reaches, from 0.2 to 1 (the whole height). @defaultValue 0.85 */
  reach?: number;
  /** How soft the light's edges are, from 0.05 (crisp) to 1. @defaultValue 0.4 */
  softness?: number;
  /** How much the light stretches sideways into ribbons, from 0.5 to 4. @defaultValue 1.8 */
  stretch?: number;
  /** Leans the light toward the first color (-1) or the second (1). @defaultValue 0 */
  balance?: number;
}

export const AURORA_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  secondaryColor: "var(--chart-2)",
  speed: 1,
  scale: 1.2,
  warp: 1.6,
  intensity: 0.6,
  reach: 0.85,
  softness: 0.4,
  stretch: 1.8,
  balance: 0,
} as const;

// Soft ribbons of light along the top edge, folded by domain warping and tinted between two colors.
const AURORA_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 u_res; uniform float u_time;
uniform vec3 u_accent; uniform vec3 u_secondary;
uniform float u_scale; uniform float u_warp; uniform float u_intensity; uniform float u_reach;
uniform float u_softness; uniform float u_balance; uniform float u_stretch;
out vec4 color;
${GLSL_NOISE}
// Three octaves, not five: more reads as busy marbling instead of light.
float soft(vec3 p){return 0.6*snoise(p)+0.3*snoise(p*2.03+vec3(7.0))+0.1*snoise(p*4.01+vec3(3.0));}
void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = vec2(uv.x * u_res.x / u_res.y / u_stretch, uv.y * 1.3) * u_scale;
  float t = u_time;
  vec2 q = vec2(soft(vec3(p, t)), soft(vec3(p + vec2(5.2, 1.3), t * 1.1)));
  float n = soft(vec3(p + u_warp * 0.5 * q, t * 0.6));
  float a = smoothstep(0.15 - u_softness, 0.15 + u_softness, n);
  float b = smoothstep(-0.4, 0.5, q.x + u_balance);
  vec3 tint = mix(u_accent, u_secondary, b);
  // Light gathers toward the top and thins out below, so the content sits on calm ground.
  float reach = smoothstep(1.0 - u_reach, 0.95, uv.y);
  float amount = clamp(a * reach * u_intensity + (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) / 128.0, 0.0, 1.0);
  color = vec4(tint * amount, amount);
}`;

/** Soft ribbons of colored light drifting along the top edge, behind content. */
export function AuroraBackground({
  className,
  color = AURORA_BACKGROUND_DEFAULTS.color,
  accentColor = AURORA_BACKGROUND_DEFAULTS.accentColor,
  secondaryColor = AURORA_BACKGROUND_DEFAULTS.secondaryColor,
  speed = AURORA_BACKGROUND_DEFAULTS.speed,
  scale = AURORA_BACKGROUND_DEFAULTS.scale,
  warp = AURORA_BACKGROUND_DEFAULTS.warp,
  intensity = AURORA_BACKGROUND_DEFAULTS.intensity,
  reach = AURORA_BACKGROUND_DEFAULTS.reach,
  softness = AURORA_BACKGROUND_DEFAULTS.softness,
  stretch = AURORA_BACKGROUND_DEFAULTS.stretch,
  balance = AURORA_BACKGROUND_DEFAULTS.balance,
}: AuroraBackgroundProps) {
  return (
    <ShaderLayer
      slot="aurora-background"
      className={className}
      fragment={AURORA_FRAGMENT}
      rate={0.05}
      speed={speed}
      pointer={false}
      colors={{ color, accentColor, secondaryColor }}
      uniforms={(c) => ({
        u_accent: c.accent,
        u_secondary: c.secondary,
        u_scale: scale,
        u_warp: warp,
        u_intensity: intensity,
        u_reach: reach,
        u_softness: softness,
        u_balance: balance,
        u_stretch: stretch,
      })}
    />
  );
}
