"use client";

import { GLSL_NOISE } from "./kit/glsl-noise";
import { ShaderLayer } from "./kit/shader-layer";

export interface CubesBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the columns: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the tallest columns. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether columns near the pointer rise. @defaultValue true */
  interactive?: boolean;
  /** The size of a column, in pixels, from 14 to 140. @defaultValue 38 */
  cellSize?: number;
  /** How far the tallest columns rise, in columns, from 0 to 6. @defaultValue 3 */
  height?: number;
  /** How closely the swells are packed, from 0.05 to 2. @defaultValue 0.4 */
  swell?: number;
  /** How much neighboring columns differ in height, from 0 to 1. @defaultValue 0.45 */
  unevenness?: number;
  /** How opaque the columns are, from 0 to 0.8. @defaultValue 0.15 */
  opacity?: number;
  /** How much darker the sides are than the tops, from 0 to 1. @defaultValue 0.85 */
  contrast?: number;
  /** How opaque the lines along the edges are, from 0 to 1. @defaultValue 0.1 */
  edgeOpacity?: number;
  /** How many of the tallest columns take the accent color, from 0 to 1. @defaultValue 0.2 */
  accentShare?: number;
  /** How far the pointer reaches, in pixels, from 0 to 500. @defaultValue 160 */
  pointerRadius?: number;
}

export const CUBES_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  cellSize: 38,
  height: 3,
  swell: 0.4,
  unevenness: 0.45,
  opacity: 0.15,
  contrast: 0.85,
  edgeOpacity: 0.1,
  accentShare: 0.2,
  pointerRadius: 160,
} as const;

// Square columns seen from above at an angle, rising and sinking in slow swells. Each pixel walks from the
// nearest column to the farthest and stops at the first face it meets.
const CUBES_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 u_res; uniform float u_time; uniform float u_dpr; uniform vec2 u_pointer; uniform float u_present;
uniform vec3 u_ink; uniform vec3 u_accent;
uniform float u_cell, u_height, u_swell, u_opacity, u_contrast, u_edge, u_accents, u_reach, u_uneven;
out vec4 color;
${GLSL_NOISE}
// Half a level of noise hides banding in slow gradients.
float grain(){ return (hash(gl_FragCoord.xy) - 0.5) / 255.0; }
vec2 toScreen(vec2 g, float c){ return vec2((g.x - g.y) * c, (g.x + g.y) * c * 0.5); }
float rise(vec2 id, float c){
  float s = u_swell;
  float h = sin(id.x * s + u_time) + sin(id.y * s * 0.83 - u_time * 0.8) + sin((id.x + id.y) * s * 0.51 + u_time * 0.6) + sin((id.x - id.y) * s * 0.67 - u_time * 0.5);
  h = clamp(h * 0.16 + 0.42, 0.0, 1.0);
  h = h * h * (3.0 - 2.0 * h);
  // No two neighbors quite level, or the swell reads as a tiled floor instead of columns.
  h = clamp(h + (hash(id + 0.5) - 0.5) * u_uneven * (0.35 + h), 0.0, 1.0);
  if (u_reach > 0.0) h = min(1.35, h + 0.8 * u_present * exp(-pow(distance(toScreen(id + 0.5, c) + 0.5 * u_res, u_pointer) / (u_reach * u_dpr), 2.0)));
  return h;
}
void main(){
  float c = u_cell * u_dpr;
  vec2 s = gl_FragCoord.xy - 0.5 * u_res;
  float top = u_height * 1.35;
  // Height is in cells; one cell of height lifts a point by c * 0.75 on screen.
  float lift = c * 0.75;
  vec2 g = vec2(s.x / c * 0.5 + s.y / c, s.y / c - s.x / c * 0.5);
  float per = lift / c;
  vec2 at = g - per * top;
  float h = top;
  vec2 id = floor(at);
  float face = 0.0, tone = 0.0; vec2 uv = vec2(0.5); float wall = 1.0; float side = 0.0;
  for (int i = 0; i < 40; i++) {
    float col = rise(id, c) * u_height;
    if (side > 0.0 && col > h) { face = side; tone = col; uv = vec2(side < 1.5 ? fract(at.y) : fract(at.x), col - h); break; }
    vec2 next = id + 1.0 - at;
    float step_ = min(next.x, next.y);
    float leave = h - step_ / per;
    if (col >= leave) { vec2 hit = at + (h - col) * per; face = 3.0; tone = col; uv = hit - id; break; }
    h = leave;
    if (h < -0.5) break;
    bool x = next.x < next.y;
    at += step_;
    id += x ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    side = x ? 1.0 : 2.0;
  }
  float level = clamp(tone / max(u_height, 0.01), 0.0, 1.35);
  float shade = face > 2.5 ? 1.0 : face > 1.5 ? 1.0 - u_contrast * 0.55 : 1.0 - u_contrast;
  float px = 1.0 / c;
  float edge = face > 2.5 ? min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y)) : min(min(uv.x, 1.0 - uv.x), uv.y);
  float line = (1.0 - smoothstep(0.4 * px * u_dpr, 1.6 * px * u_dpr, edge)) * u_edge;
  // Walls sink into shadow toward the ground.
  float fade = face > 2.5 ? 1.0 : exp(-uv.y * 0.9);
  float hot = smoothstep(1.0 - u_accents, 1.15, level) * (face > 2.5 ? 1.0 : 0.55) * step(0.001, u_accents);
  float alpha = clamp((u_opacity * shade * (0.35 + 0.65 * level) + line * (0.4 + 0.6 * level)) * fade + hot * 0.28 * fade + grain(), 0.0, 1.0);
  color = vec4(mix(u_ink, u_accent, hot) * alpha, alpha);
}`;

/** Square columns that rise and sink in slow swells, lifting near the pointer, behind content. */
export function CubesBackground({
  className,
  color = CUBES_BACKGROUND_DEFAULTS.color,
  accentColor = CUBES_BACKGROUND_DEFAULTS.accentColor,
  speed = CUBES_BACKGROUND_DEFAULTS.speed,
  interactive = CUBES_BACKGROUND_DEFAULTS.interactive,
  cellSize = CUBES_BACKGROUND_DEFAULTS.cellSize,
  height = CUBES_BACKGROUND_DEFAULTS.height,
  swell = CUBES_BACKGROUND_DEFAULTS.swell,
  unevenness = CUBES_BACKGROUND_DEFAULTS.unevenness,
  opacity = CUBES_BACKGROUND_DEFAULTS.opacity,
  contrast = CUBES_BACKGROUND_DEFAULTS.contrast,
  edgeOpacity = CUBES_BACKGROUND_DEFAULTS.edgeOpacity,
  accentShare = CUBES_BACKGROUND_DEFAULTS.accentShare,
  pointerRadius = CUBES_BACKGROUND_DEFAULTS.pointerRadius,
}: CubesBackgroundProps) {
  return (
    <ShaderLayer
      slot="cubes-background"
      className={className}
      fragment={CUBES_FRAGMENT}
      rate={0.55}
      speed={speed}
      pointer={interactive}
      colors={{ color, accentColor }}
      uniforms={(c) => ({
        u_ink: c.color,
        u_accent: c.accent,
        u_cell: cellSize,
        u_height: height,
        u_swell: swell,
        u_uneven: unevenness,
        u_opacity: opacity,
        u_contrast: contrast,
        u_edge: edgeOpacity,
        u_accents: accentShare,
        u_reach: pointerRadius,
      })}
    />
  );
}
