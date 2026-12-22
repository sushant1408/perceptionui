"use client";

import { GLSL_NOISE } from "./kit/glsl-noise";
import { ShaderLayer } from "./kit/shader-layer";

export interface WeaveBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the lines: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the pulses. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** The size of a tile, in pixels, from 14 to 160. @defaultValue 44 */
  tileSize?: number;
  /** How thick the lines are, in pixels, from 0.5 to 14. @defaultValue 1.25 */
  lineWidth?: number;
  /** How opaque the lines are, from 0.02 to 0.8. @defaultValue 0.15 */
  opacity?: number;
  /** How often tiles turn, as a multiple of the natural rate, from 0 to 4. At 0 they never turn. @defaultValue 0.7 */
  turnRate?: number;
  /** How fast pulses run, in tiles a second, from 0 to 3. @defaultValue 0.55 */
  flow?: number;
  /** How long a pulse is, as a share of a tile, from 0.05 to 1. @defaultValue 0.7 */
  pulse?: number;
  /** How bright the pulses are, from 0 to 1. @defaultValue 0.75 */
  glow?: number;
  /** How much of the area has pulses, from 0 to 1. @defaultValue 0.3 */
  coverage?: number;
}

export const WEAVE_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  tileSize: 44,
  lineWidth: 1.25,
  opacity: 0.15,
  turnRate: 0.7,
  flow: 0.55,
  pulse: 0.7,
  glow: 0.75,
  coverage: 0.3,
} as const;

// Truchet tiles: two quarter arcs per tile, so any mix of turns still joins into unbroken lines. Tiles turn a
// quarter now and then, and pulses run the lines: in every other tile they enter by a side and leave by top
// or bottom, in the rest the reverse, which keeps them moving the same way across every seam.
const WEAVE_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 u_res; uniform float u_time; uniform float u_dpr;
uniform vec3 u_ink; uniform vec3 u_accent;
uniform float u_cell, u_line, u_opacity, u_turns, u_flow, u_pulse, u_glow, u_patch;
out vec4 color;
${GLSL_NOISE}
void main(){
  float cell = u_cell * u_dpr;
  vec2 at = (gl_FragCoord.xy - 0.5 * u_res) / cell;
  vec2 id = floor(at);
  vec2 q = fract(at) - 0.5;
  float seed = hash(id + 3.1);
  float clock = u_time * u_turns * 0.12 + seed * 17.0;
  float turn = floor(clock);
  float move = u_turns > 0.0 ? smoothstep(0.86, 1.0, fract(clock)) : 0.0;
  float quarter = turn + move;
  float a = quarter * 1.5707963;
  q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q;
  vec2 corner = q.x + q.y < 0.0 ? vec2(-0.5) : vec2(0.5);
  vec2 d = abs(q - corner);
  float r = length(d);
  float w = u_line * u_dpr * 0.5 / cell;
  float aa = 0.75 / cell;
  float line = 1.0 - smoothstep(w - aa, w + aa, abs(r - 0.5));
  float along = atan(d.y, d.x) / 1.5707963;
  if (mod(id.x + id.y + turn, 2.0) > 0.5) along = 1.0 - along;
  // Neighbors stay in step, but far apart the pulses drift out of it, so the surface never ticks as one.
  float phase = fract(along - u_time * u_flow + 2.5 * snoise(vec3(at * 0.06, 4.0)));
  float head = smoothstep(1.0 - u_pulse, 1.0, phase) * (1.0 - smoothstep(0.97, 1.0, phase));
  float where = smoothstep(1.0 - u_patch * 1.4, 1.25 - u_patch * 1.4, snoise(vec3(at * 0.11, u_time * 0.09)) * 0.5 + 0.5);
  // Pulses fade out as a tile starts to turn, and back in after.
  float still = u_turns > 0.0 ? (1.0 - smoothstep(0.0, 0.25, move)) * smoothstep(0.0, 0.06, fract(clock)) : 1.0;
  float hot = head * where * still * u_glow;
  float alpha = line * max(u_opacity, hot);
  color = vec4(mix(u_ink, u_accent, clamp(hot * 1.6, 0.0, 1.0)) * alpha, alpha);
}`;

/** Curved tiles that turn a quarter at a time, with pulses running along their lines, behind content. */
export function WeaveBackground({
  className,
  color = WEAVE_BACKGROUND_DEFAULTS.color,
  accentColor = WEAVE_BACKGROUND_DEFAULTS.accentColor,
  speed = WEAVE_BACKGROUND_DEFAULTS.speed,
  tileSize = WEAVE_BACKGROUND_DEFAULTS.tileSize,
  lineWidth = WEAVE_BACKGROUND_DEFAULTS.lineWidth,
  opacity = WEAVE_BACKGROUND_DEFAULTS.opacity,
  turnRate = WEAVE_BACKGROUND_DEFAULTS.turnRate,
  flow = WEAVE_BACKGROUND_DEFAULTS.flow,
  pulse = WEAVE_BACKGROUND_DEFAULTS.pulse,
  glow = WEAVE_BACKGROUND_DEFAULTS.glow,
  coverage = WEAVE_BACKGROUND_DEFAULTS.coverage,
}: WeaveBackgroundProps) {
  return (
    <ShaderLayer
      slot="weave-background"
      className={className}
      fragment={WEAVE_FRAGMENT}
      rate={1}
      speed={speed}
      pointer={false}
      colors={{ color, accentColor }}
      uniforms={(c) => ({
        u_ink: c.color,
        u_accent: c.accent,
        u_cell: tileSize,
        u_line: lineWidth,
        u_opacity: opacity,
        u_turns: turnRate,
        u_flow: flow,
        u_pulse: pulse,
        u_glow: glow,
        u_patch: coverage,
      })}
    />
  );
}
