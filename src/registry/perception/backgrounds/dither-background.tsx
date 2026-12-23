"use client";

import { layeredScene } from "./kit/layered";
import { PassesLayer } from "./kit/passes-layer";

export interface DitherBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the pixels: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the brightest pixels. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether it answers the pointer. @defaultValue true */
  interactive?: boolean;
  /** The size of a pixel, in CSS pixels, from 1 to 24. @defaultValue 5 */
  pixelSize?: number;
  /** How many shapes there are, from 0.3 to 6. Higher makes them smaller. @defaultValue 1.4 */
  scale?: number;
  /** How many shades there are, from 1 to 8. @defaultValue 3 */
  tones?: number;
  /** How sharply light turns to dark, from 0.3 to 5. @defaultValue 1.5 */
  contrast?: number;
  /** How much of the area stays empty, from -0.4 to 0.8. @defaultValue 0.2 */
  threshold?: number;
  /** The share of the light in the accent color, from 0 to 1. @defaultValue 0.26 */
  accentShare?: number;
  /** How far it gathers toward the top right, away from text on the left, from 0 to 1. At 0 it fills the area evenly. @defaultValue 1 */
  bias?: number;
  /** How opaque the brightest pixels are, from 0.02 to 1. @defaultValue 0.3 */
  opacity?: number;
  /** How far around the pointer pixels light up, in pixels, from 0 to 500. At 0 it does nothing. @defaultValue 130 */
  pointerRadius?: number;
}

export const DITHER_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  pixelSize: 5,
  scale: 1.4,
  tones: 3,
  contrast: 1.5,
  threshold: 0.2,
  accentShare: 0.26,
  bias: 1,
  opacity: 0.3,
  pointerRadius: 130,
} as const;

type DitherSettings = Required<Omit<DitherBackgroundProps, "className" | "color" | "accentColor">>;

// How light it is.
const SHAPES = `
uniform float u_scale;
void main(){ vec2 f=uv*u_res;
  vec2 p=f/min(u_res.x,u_res.y)*u_scale; float t=u_time; p+=0.45*vec2(snoise(vec3(p*0.6,t)),snoise(vec3(p*0.6+9.0,t)));
  color=vec4(0.5+0.5*(snoise(vec3(p*0.8,t*0.8))*0.8+snoise(vec3(p*1.9,t*1.3))*0.2));
}`;

// Each pixel picks one of a few tones, by an 8x8 ordered pattern.
const MARKS = `
uniform float u_pixelSize; uniform float u_tones; uniform float u_contrast; uniform float u_threshold; uniform float u_accentShare; uniform float u_bias; uniform float u_opacity; uniform float u_pointerRadius;
float b2(vec2 a){ a=floor(a); return fract(a.x*0.5+a.y*a.y*0.75); }
float b8(vec2 a){ return (b2(a*0.25)*0.25+b2(a*0.5))*0.25+b2(a); }
void main(){
  float cell=u_pixelSize*u_dpr; vec2 id=floor(gl_FragCoord.xy/cell); vec2 at=(id+0.5)*cell; float body=texture(u_field,at/u_res).r;
  float slope=mix(1.0,smoothstep(0.25,1.0,at.x/u_res.x*0.8+0.4*(1.0-at.y/u_res.y)),u_bias);
  body=clamp((body-0.5)*u_contrast+0.5-u_threshold+0.12,0.0,1.0)*slope+near(at,u_pointerRadius)*0.45; body=clamp(body,0.0,1.0);
  float tone=min(u_tones,floor(body*u_tones+b8(id)*0.98)); float a=tone/u_tones;
  float hot=smoothstep(1.0-u_accentShare,1.0-u_accentShare+0.15,body+b8(id+3.0)*0.12-0.06);
  vec3 c=mix(u_color,u_accent,step(0.5,hot)); a*=u_opacity*(1.0+0.25*hot); color=vec4(c*a,a);
}`;

const ditherScene = layeredScene<DitherSettings>(SHAPES, MARKS, 0.1);

/** Soft light broken into chunky pixels a few tones deep, like an old screen, behind content. */
export function DitherBackground({
  className,
  color = DITHER_BACKGROUND_DEFAULTS.color,
  accentColor = DITHER_BACKGROUND_DEFAULTS.accentColor,
  speed = DITHER_BACKGROUND_DEFAULTS.speed,
  interactive = DITHER_BACKGROUND_DEFAULTS.interactive,
  pixelSize = DITHER_BACKGROUND_DEFAULTS.pixelSize,
  scale = DITHER_BACKGROUND_DEFAULTS.scale,
  tones = DITHER_BACKGROUND_DEFAULTS.tones,
  contrast = DITHER_BACKGROUND_DEFAULTS.contrast,
  threshold = DITHER_BACKGROUND_DEFAULTS.threshold,
  accentShare = DITHER_BACKGROUND_DEFAULTS.accentShare,
  bias = DITHER_BACKGROUND_DEFAULTS.bias,
  opacity = DITHER_BACKGROUND_DEFAULTS.opacity,
  pointerRadius = DITHER_BACKGROUND_DEFAULTS.pointerRadius,
}: DitherBackgroundProps) {
  return (
    <PassesLayer
      slot="dither-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ speed, interactive, pixelSize, scale, tones, contrast, threshold, accentShare, bias, opacity, pointerRadius }}
      scene={ditherScene}
    />
  );
}
