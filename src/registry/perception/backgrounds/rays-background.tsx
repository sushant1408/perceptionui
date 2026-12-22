"use client";

import { GLSL_NOISE } from "./kit/glsl-noise";
import { ShaderLayer } from "./kit/shader-layer";

export interface RaysBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the light as it falls: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the light near its source. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether the shafts lean toward the pointer. @defaultValue true */
  interactive?: boolean;
  /** Where the light comes from across the area, from -0.2 to 1.2: 0 is the left edge, 1 the right. @defaultValue 0.72 */
  originX?: number;
  /** How far above the top edge the light comes from, as a share of the height, from 0 to 1. @defaultValue 0.12 */
  originY?: number;
  /** The direction the light points, in degrees, from -80 to 80: 0 is straight down. @defaultValue -22 */
  angle?: number;
  /** How wide the light fans out, in degrees, from 10 to 180. @defaultValue 110 */
  spread?: number;
  /** How many shafts there are, from 0.5 to 20: higher is more, thinner ones. @defaultValue 4.5 */
  rays?: number;
  /** How far the light reaches, as a multiple of the height, from 0.2 to 4. @defaultValue 1.4 */
  length?: number;
  /** How soft the edges of the shafts are, from 0.02 to 1. @defaultValue 0.35 */
  softness?: number;
  /** How opaque the light is, from 0 to 1. @defaultValue 0.5 */
  opacity?: number;
  /** How strongly the accent color shows near the source, from 0 to 1. @defaultValue 0.6 */
  highlight?: number;
  /** How far the shafts lean toward the pointer, from 0 to 1. @defaultValue 0.15 */
  lean?: number;
}

export const RAYS_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  originX: 0.72,
  originY: 0.12,
  angle: -22,
  spread: 110,
  rays: 4.5,
  length: 1.4,
  softness: 0.35,
  opacity: 0.5,
  highlight: 0.6,
  lean: 0.15,
} as const;

// Shafts of light fanning out of one point above the top edge.
const RAYS_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 u_res; uniform float u_time; uniform vec2 u_pointer; uniform float u_present;
uniform vec3 u_ink; uniform vec3 u_accent;
uniform float u_x, u_y, u_tilt, u_spread, u_rays, u_length, u_soft, u_opacity, u_core, u_lean;
out vec4 color;
${GLSL_NOISE}
// Half a level of noise hides banding in slow gradients.
float grain(){ return (hash(gl_FragCoord.xy) - 0.5) / 255.0; }
void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  vec2 from = vec2(u_x * aspect, 1.0 + u_y);
  vec2 d = vec2(uv.x * aspect, uv.y) - from;
  float dist = length(d);
  float lean = u_pointer.x > -9999.0 ? (u_pointer.x / u_res.x - u_x) * u_lean * u_present : 0.0;
  float a = atan(d.x, -d.y) - radians(u_tilt) - lean;
  float n = snoise(vec3(a * u_rays, u_time, 0.0)) * 0.6 + snoise(vec3(a * u_rays * 2.7, -u_time * 1.4, 5.0)) * 0.4;
  float shaft = smoothstep(-u_soft, u_soft + 0.35, n - 0.1);
  float half_ = radians(u_spread) * 0.5;
  float cone = 1.0 - smoothstep(half_ * 0.35, half_, abs(a));
  float fall = exp(-dist / max(u_length, 0.01) * 1.6);
  float light = shaft * cone * fall;
  float near = exp(-dist / max(u_length, 0.01) * 4.0) * u_core;
  float alpha = clamp(light * u_opacity + grain(), 0.0, 1.0);
  color = vec4(mix(u_ink, u_accent, clamp(near * 2.2, 0.0, 1.0)) * alpha, alpha);
}`;

/** Shafts of light fanning out from above, leaning toward the pointer, behind content. */
export function RaysBackground({
  className,
  color = RAYS_BACKGROUND_DEFAULTS.color,
  accentColor = RAYS_BACKGROUND_DEFAULTS.accentColor,
  speed = RAYS_BACKGROUND_DEFAULTS.speed,
  interactive = RAYS_BACKGROUND_DEFAULTS.interactive,
  originX = RAYS_BACKGROUND_DEFAULTS.originX,
  originY = RAYS_BACKGROUND_DEFAULTS.originY,
  angle = RAYS_BACKGROUND_DEFAULTS.angle,
  spread = RAYS_BACKGROUND_DEFAULTS.spread,
  rays = RAYS_BACKGROUND_DEFAULTS.rays,
  length = RAYS_BACKGROUND_DEFAULTS.length,
  softness = RAYS_BACKGROUND_DEFAULTS.softness,
  opacity = RAYS_BACKGROUND_DEFAULTS.opacity,
  highlight = RAYS_BACKGROUND_DEFAULTS.highlight,
  lean = RAYS_BACKGROUND_DEFAULTS.lean,
}: RaysBackgroundProps) {
  return (
    <ShaderLayer
      slot="rays-background"
      className={className}
      fragment={RAYS_FRAGMENT}
      rate={0.12}
      speed={speed}
      pointer={interactive}
      colors={{ color, accentColor }}
      uniforms={(c) => ({
        u_ink: c.color,
        u_accent: c.accent,
        u_x: originX,
        u_y: originY,
        u_tilt: angle,
        u_spread: spread,
        u_rays: rays,
        u_length: length,
        u_soft: softness,
        u_opacity: opacity,
        u_core: highlight,
        u_lean: lean,
      })}
    />
  );
}
