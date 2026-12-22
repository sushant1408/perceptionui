"use client";

import { GLSL_NOISE } from "./kit/glsl-noise";
import { ShaderLayer } from "./kit/shader-layer";

export interface CausticsBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the light: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color where the light is strongest. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether the light bends and brightens around the pointer. @defaultValue true */
  interactive?: boolean;
  /** How much water is in view, from 0.8 to 14: higher shows more, smaller cells. @defaultValue 4 */
  scale?: number;
  /** How far the light bends out of shape, from 0 to 1.5. @defaultValue 0.35 */
  wobble?: number;
  /** How thin the lines of light are, from 0.2 to 4: higher is thinner. @defaultValue 1 */
  sharpness?: number;
  /** How opaque the light is, from 0.02 to 1. @defaultValue 0.26 */
  opacity?: number;
  /** How strongly the accent color shows where lines meet, from 0 to 1. @defaultValue 0.35 */
  highlight?: number;
  /** How far the pointer reaches, in pixels, from 0 to 500. @defaultValue 220 */
  pointerRadius?: number;
}

export const CAUSTICS_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  scale: 4,
  wobble: 0.35,
  sharpness: 1,
  opacity: 0.26,
  highlight: 0.35,
  pointerRadius: 220,
} as const;

// Light on the floor of a pool: two drifting webs of cells. Light gathers along the seams between cells and
// most of all where seams meet, so the lines swell at their joints instead of keeping one width.
const CAUSTICS_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 u_res; uniform float u_time; uniform float u_dpr; uniform vec2 u_pointer; uniform float u_present;
uniform vec3 u_ink; uniform vec3 u_accent;
uniform float u_scale, u_wobble, u_sharp, u_opacity, u_core, u_lens;
out vec4 color;
${GLSL_NOISE}
// Half a level of noise hides banding in slow gradients.
float grain(){ return (hash(gl_FragCoord.xy) - 0.5) / 255.0; }
vec2 hash2(vec2 p){ return vec2(hash(p), hash(p + 19.7)); }
float web(vec2 p, float t){
  vec2 id = floor(p), f = fract(p);
  float a = 9.0, b = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 c = vec2(float(x), float(y));
    vec2 o = 0.5 + 0.42 * sin(t + 6.2831853 * hash2(id + c));
    float d = length(c + o - f);
    if (d < a) { b = a; a = d; } else if (d < b) b = d;
  }
  float seam = exp(-(b - a) * 9.0 * u_sharp);
  return seam * smoothstep(0.25, 0.85, a);
}
void main(){
  vec2 p = gl_FragCoord.xy / u_res.y * u_scale;
  float lens = u_lens > 0.0 ? u_present * exp(-pow(distance(gl_FragCoord.xy, u_pointer) / (u_lens * u_dpr), 2.0)) : 0.0;
  p += u_wobble * (1.0 + lens * 0.8) * vec2(snoise(vec3(p * 0.6, u_time * 0.25)), snoise(vec3(p * 0.6 + 7.0, u_time * 0.25)));
  float light = web(p, u_time) + 0.55 * web(p * 1.63 + 11.0, u_time * 1.2);
  // Slow brighter and dimmer water, so the floor isn't lit evenly.
  light *= 0.55 + 0.6 * smoothstep(-0.6, 0.7, snoise(vec3(p * 0.28 + 3.0, u_time * 0.12)));
  light *= 1.0 + lens * 0.8;
  float core = smoothstep(0.35, 1.0, light) * u_core;
  float alpha = clamp(light * u_opacity * (1.0 + core) + grain(), 0.0, 1.0);
  color = vec4(mix(u_ink, u_accent, core) * alpha, alpha);
}`;

/** Webs of light on the floor of a pool, brighter around the pointer, behind content. */
export function CausticsBackground({
  className,
  color = CAUSTICS_BACKGROUND_DEFAULTS.color,
  accentColor = CAUSTICS_BACKGROUND_DEFAULTS.accentColor,
  speed = CAUSTICS_BACKGROUND_DEFAULTS.speed,
  interactive = CAUSTICS_BACKGROUND_DEFAULTS.interactive,
  scale = CAUSTICS_BACKGROUND_DEFAULTS.scale,
  wobble = CAUSTICS_BACKGROUND_DEFAULTS.wobble,
  sharpness = CAUSTICS_BACKGROUND_DEFAULTS.sharpness,
  opacity = CAUSTICS_BACKGROUND_DEFAULTS.opacity,
  highlight = CAUSTICS_BACKGROUND_DEFAULTS.highlight,
  pointerRadius = CAUSTICS_BACKGROUND_DEFAULTS.pointerRadius,
}: CausticsBackgroundProps) {
  return (
    <ShaderLayer
      slot="caustics-background"
      className={className}
      fragment={CAUSTICS_FRAGMENT}
      rate={0.4}
      speed={speed}
      pointer={interactive}
      colors={{ color, accentColor }}
      uniforms={(c) => ({
        u_ink: c.color,
        u_accent: c.accent,
        u_scale: scale,
        u_wobble: wobble,
        u_sharp: sharpness,
        u_opacity: opacity,
        u_core: highlight,
        u_lens: pointerRadius,
      })}
    />
  );
}
