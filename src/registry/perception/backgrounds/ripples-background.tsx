"use client";

import { GLSL_NOISE } from "./kit/glsl-noise";
import { ShaderLayer } from "./kit/shader-layer";

export interface RipplesBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the rings: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of some of the rings. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether the pointer sends out rings of its own. @defaultValue true */
  interactive?: boolean;
  /** How many drops are spreading at once, from 1 to 16. @defaultValue 7 */
  drops?: number;
  /** The distance between rings, in pixels, from 5 to 120. @defaultValue 22 */
  wavelength?: number;
  /** How far the rings of one drop trail behind the first, in pixels, from 10 to 500. @defaultValue 110 */
  trainLength?: number;
  /** How far a drop spreads before it fades, in pixels, from 80 to 1600. @defaultValue 620 */
  reach?: number;
  /** The angle the water is seen at, from 0 to 0.85: 0 is from straight above. @defaultValue 0.45 */
  tilt?: number;
  /** How opaque the rings are, from 0 to 1. @defaultValue 0.55 */
  opacity?: number;
  /** The share of drops in the accent color, from 0 to 1. @defaultValue 0.3 */
  accentShare?: number;
  /** How far the rings around the pointer reach, in pixels, from 0 to 500. At 0 there are none. @defaultValue 140 */
  pointerRadius?: number;
}

export const RIPPLES_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  drops: 7,
  wavelength: 22,
  trainLength: 110,
  reach: 620,
  tilt: 0.45,
  opacity: 0.55,
  accentShare: 0.3,
  pointerRadius: 140,
} as const;

// Drops landing on still water seen at a slant. Every drop sends out a short train of rings; rings add up
// where they cross, and the water is lit from one side, so only their near slopes catch the light.
const RIPPLES_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 u_res; uniform float u_time; uniform float u_dpr; uniform vec2 u_pointer; uniform float u_present;
uniform vec3 u_ink; uniform vec3 u_accent;
uniform float u_drops, u_wave, u_train, u_reach, u_tilt, u_opacity, u_accents, u_trace;
out vec4 color;
${GLSL_NOISE}
// Half a level of noise hides banding in slow gradients.
float grain(){ return (hash(gl_FragCoord.xy) - 0.5) / 255.0; }
float ring(float d, float r, float wave, float train){
  float x = d - r;
  float q = (x + train * 0.5) / (train * 0.5);
  float env = exp(-q * q);
  return sin(x / wave * 6.2831853) * env;
}
void main(){
  float squash = 1.0 - u_tilt;
  vec2 p = vec2(gl_FragCoord.x, gl_FragCoord.y / squash) / u_dpr;
  vec2 size = vec2(u_res.x, u_res.y / squash) / u_dpr;
  vec2 slope = vec2(0.0);
  float hot = 0.0;
  int count = int(u_drops);
  for (int i = 0; i < 16; i++) {
    if (i >= count) break;
    float k = float(i);
    float clock = u_time * (0.85 + 0.3 * hash(vec2(k, 9.0))) + k / u_drops + hash(vec2(k, 4.0));
    float n = floor(clock), age = fract(clock);
    vec2 at = size * vec2(hash(vec2(k, n)), hash(vec2(n, k + 31.0)));
    float r = age * u_reach;
    vec2 v = p - at;
    float d = length(v);
    float life = smoothstep(0.0, 0.04, age) * pow(1.0 - age, 1.6);
    float w = ring(d, r, u_wave, u_train) * life;
    slope += v / max(d, 1.0) * w;
    hot += step(hash(vec2(n, k + 7.0)), u_accents) * abs(w);
  }
  if (u_trace > 0.0 && u_present > 0.01) {
    vec2 v = p - vec2(u_pointer.x, u_pointer.y / squash) / u_dpr;
    float d = length(v);
    slope += v / max(d, 1.0) * sin(d / u_wave * 6.2831853 - u_time * 42.0) * exp(-d / (u_trace * 0.5)) * smoothstep(2.0, 30.0, d) * 0.8 * u_present;
  }
  float light = dot(slope, normalize(vec2(-0.5, 0.85)));
  float bright = max(light, 0.0);
  float dim = max(-light, 0.0) * 0.3;
  float alpha = clamp((bright + dim) * u_opacity + grain(), 0.0, 1.0);
  color = vec4(mix(u_ink, u_accent, clamp(hot * 1.6, 0.0, 1.0)) * alpha, alpha);
}`;

/** Drops landing on still water, sending out rings that cross, behind content. */
export function RipplesBackground({
  className,
  color = RIPPLES_BACKGROUND_DEFAULTS.color,
  accentColor = RIPPLES_BACKGROUND_DEFAULTS.accentColor,
  speed = RIPPLES_BACKGROUND_DEFAULTS.speed,
  interactive = RIPPLES_BACKGROUND_DEFAULTS.interactive,
  drops = RIPPLES_BACKGROUND_DEFAULTS.drops,
  wavelength = RIPPLES_BACKGROUND_DEFAULTS.wavelength,
  trainLength = RIPPLES_BACKGROUND_DEFAULTS.trainLength,
  reach = RIPPLES_BACKGROUND_DEFAULTS.reach,
  tilt = RIPPLES_BACKGROUND_DEFAULTS.tilt,
  opacity = RIPPLES_BACKGROUND_DEFAULTS.opacity,
  accentShare = RIPPLES_BACKGROUND_DEFAULTS.accentShare,
  pointerRadius = RIPPLES_BACKGROUND_DEFAULTS.pointerRadius,
}: RipplesBackgroundProps) {
  return (
    <ShaderLayer
      slot="ripples-background"
      className={className}
      fragment={RIPPLES_FRAGMENT}
      rate={0.16}
      speed={speed}
      pointer={interactive}
      colors={{ color, accentColor }}
      uniforms={(c) => ({
        u_ink: c.color,
        u_accent: c.accent,
        u_drops: drops,
        u_wave: wavelength,
        u_train: trainLength,
        u_reach: reach,
        u_tilt: tilt,
        u_opacity: opacity,
        u_accents: accentShare,
        u_trace: pointerRadius,
      })}
    />
  );
}
