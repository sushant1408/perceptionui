"use client";

import { layeredScene } from "./kit/layered";
import { PassesLayer } from "./kit/passes-layer";

export interface GrainBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of one of the three pools of color: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the second pool of color. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** The color of the third pool of color. @defaultValue "var(--chart-2)" */
  secondaryColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether it answers the pointer. @defaultValue true */
  interactive?: boolean;
  /** How many pools there are, from 0.3 to 5. Higher makes them smaller. @defaultValue 1.3 */
  scale?: number;
  /** How much the pools bend into each other, from 0 to 2. @defaultValue 0.6 */
  warp?: number;
  /** How much the color breaks up into grain, from 0 to 1. At 0 it is a smooth gradient. @defaultValue 0.85 */
  grain?: number;
  /** The size of a grain, in pixels, from 0.5 to 8. @defaultValue 1 */
  grainSize?: number;
  /** How many times a second the grain changes, from 0 to 24. At 0 it stays put. @defaultValue 0 */
  flicker?: number;
  /** The share of the area in the accent color, from 0 to 1. @defaultValue 0.65 */
  accentShare?: number;
  /** How far it gathers toward the top right, away from text on the left, from 0 to 1. At 0 it fills the area evenly. @defaultValue 0.8 */
  bias?: number;
  /** How opaque the color is, from 0.02 to 1. @defaultValue 0.45 */
  opacity?: number;
  /** How far around the pointer the color gathers, in pixels, from 0 to 600. At 0 it does nothing. @defaultValue 200 */
  pointerRadius?: number;
}

export const GRAIN_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  secondaryColor: "var(--chart-2)",
  speed: 1,
  interactive: true,
  scale: 1.3,
  warp: 0.6,
  grain: 0.85,
  grainSize: 1,
  flicker: 0,
  accentShare: 0.65,
  bias: 0.8,
  opacity: 0.45,
  pointerRadius: 200,
} as const;

type GrainSettings = Required<Omit<GrainBackgroundProps, "className" | "color" | "accentColor" | "secondaryColor">>;

// How strong each of the three colors is, bent into each other.
const SHAPES = `
uniform float u_scale; uniform float u_warp;
void main(){ vec2 f=uv*u_res;
  vec2 p=f/min(u_res.x,u_res.y)*u_scale; float t=u_time;
  p+=u_warp*vec2(snoise(vec3(p*0.55,t)),snoise(vec3(p*0.55+7.3,t*0.9)));
  color=vec4(snoise(vec3(p*0.62,t*0.7+3.0)),snoise(vec3(p*0.5+21.0,t*0.8)),snoise(vec3(p*0.45-13.0,t*0.6)),1.0)*0.5+0.5;
}`;

// How fast the shapes drift. The flicker is counted in seconds, so it is divided back out there.
const PACE = 0.07;

// Where the color thins out it breaks into grain.
const MARKS = `
uniform float u_grain; uniform float u_grainSize; uniform float u_flicker; uniform float u_accentShare; uniform float u_bias; uniform float u_opacity; uniform float u_pointerRadius;
void main(){
  vec3 s=texture(u_field,uv).rgb;
  float slope=mix(1.0,smoothstep(0.1,0.95,gl_FragCoord.x/u_res.x*0.75+0.35*(1.0-gl_FragCoord.y/u_res.y)),u_bias);
  float body=clamp(smoothstep(0.18,0.95,s.r)*slope+near(gl_FragCoord.xy,u_pointerRadius)*0.35,0.0,1.0);
  vec3 c=mix(u_color,u_accent,smoothstep(1.0-u_accentShare-0.25,1.0-u_accentShare+0.25,s.g)); c=mix(c,u_secondary,smoothstep(0.55,0.9,s.b)*u_accentShare*0.9);
  float n=speckle(floor(gl_FragCoord.xy/max(1.0,u_grainSize*u_dpr))+vec2(floor(u_time*u_flicker/${PACE})*37.0,11.0));
  float speck=smoothstep(-0.12,0.12,body*1.15-n); float a=body*mix(1.0,speck*1.35,u_grain)*u_opacity; color=vec4(c*a,a);
}`;

const grainScene = layeredScene<GrainSettings>(SHAPES, MARKS, PACE);

/** Pools of color that merge into each other and break up into film grain, behind content. */
export function GrainBackground({
  className,
  color = GRAIN_BACKGROUND_DEFAULTS.color,
  accentColor = GRAIN_BACKGROUND_DEFAULTS.accentColor,
  secondaryColor = GRAIN_BACKGROUND_DEFAULTS.secondaryColor,
  speed = GRAIN_BACKGROUND_DEFAULTS.speed,
  interactive = GRAIN_BACKGROUND_DEFAULTS.interactive,
  scale = GRAIN_BACKGROUND_DEFAULTS.scale,
  warp = GRAIN_BACKGROUND_DEFAULTS.warp,
  grain = GRAIN_BACKGROUND_DEFAULTS.grain,
  grainSize = GRAIN_BACKGROUND_DEFAULTS.grainSize,
  flicker = GRAIN_BACKGROUND_DEFAULTS.flicker,
  accentShare = GRAIN_BACKGROUND_DEFAULTS.accentShare,
  bias = GRAIN_BACKGROUND_DEFAULTS.bias,
  opacity = GRAIN_BACKGROUND_DEFAULTS.opacity,
  pointerRadius = GRAIN_BACKGROUND_DEFAULTS.pointerRadius,
}: GrainBackgroundProps) {
  return (
    <PassesLayer
      slot="grain-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor, secondaryColor }}
      props={{ speed, interactive, scale, warp, grain, grainSize, flicker, accentShare, bias, opacity, pointerRadius }}
      scene={grainScene}
    />
  );
}
