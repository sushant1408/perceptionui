"use client";

import { layeredScene } from "./kit/layered";
import { PassesLayer } from "./kit/passes-layer";

export interface MatrixBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the lamps: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the brightest lamps. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether it answers the pointer. @defaultValue true */
  interactive?: boolean;
  /** The space between two lamps, in pixels, from 6 to 60. @defaultValue 14 */
  cellSize?: number;
  /** How much of that space a lamp fills, from 0.1 to 1. @defaultValue 0.5 */
  dotSize?: number;
  /** How opaque a lamp that is off looks, from 0 to 0.5. @defaultValue 0.05 */
  offOpacity?: number;
  /** How many levels of brightness a lamp has, from 1 to 12. @defaultValue 5 */
  steps?: number;
  /** How long each pattern plays before the next one wipes in, in seconds at `speed` 1, from 3 to 60. @defaultValue 13 */
  sceneDuration?: number;
  /** How fine the patterns are, from 0.3 to 4. @defaultValue 1 */
  scale?: number;
  /** The share of the brightness range in the accent color, from 0 to 1. @defaultValue 0.09 */
  accentShare?: number;
  /** How much a lit lamp glows around itself, from 0 to 1. @defaultValue 0.35 */
  halo?: number;
  /** How opaque a lit lamp is, from 0.02 to 1. @defaultValue 0.24 */
  opacity?: number;
  /** How far around the pointer lamps light up, in pixels, from 0 to 500. At 0 it does nothing. @defaultValue 110 */
  pointerRadius?: number;
}

export const MATRIX_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  cellSize: 14,
  dotSize: 0.5,
  offOpacity: 0.05,
  steps: 5,
  sceneDuration: 13,
  scale: 1,
  accentShare: 0.09,
  halo: 0.35,
  opacity: 0.24,
  pointerRadius: 110,
} as const;

type MatrixSettings = Required<Omit<MatrixBackgroundProps, "className" | "color" | "accentColor">>;

// How bright each lamp is, one texel a lamp: four patterns in turn, each wiping in from the left, with an afterglow.
const LAMPS = `
uniform float u_cellSize; uniform float u_steps; uniform float u_sceneDuration; uniform float u_scale; uniform float u_pointerRadius;
float scene(float n,vec2 g,vec2 id,float t){
  if(n<0.5){ vec2 c=vec2(0.35*sin(t*0.21),0.2*cos(t*0.17)); return 0.5+0.5*sin(length(g-c)*15.0*u_scale-t*2.6); }
  if(n<1.5){ float s=snoise(vec3(id.x*0.09*u_scale,3.0,t*0.45))*0.5+snoise(vec3(id.x*0.31*u_scale,9.0,t*0.9))*0.2; float top=(g.y+0.5)-(0.42+s*0.55); return clamp(-top*7.0,0.0,1.0)*(0.35+0.65*exp(-abs(top)*9.0)); }
  if(n<2.5) return smoothstep(-0.15,0.75,snoise(vec3(g*2.1*u_scale,t*0.32))+0.35*snoise(vec3(g*4.6*u_scale,t*0.5)));
  float k=g.x*0.8+g.y*0.6; return pow(0.5+0.5*sin(k*13.0*u_scale-t*2.2+1.6*snoise(vec3(g*1.3,t*0.12))),2.0);
}
void main(){
  float cell=u_cellSize*u_dpr; vec2 id=floor(gl_FragCoord.xy); vec2 at=(id+0.5)*cell; vec2 g=(at-0.5*u_res)/min(u_res.x,u_res.y); float t=u_time;
  float lamp=0.0;
  for(int k=0;k<4;k++){ float back=float(k)*0.11; float tt=t-back; float turn=tt/(u_sceneDuration*0.7); float now=floor(turn);
    float wipe=clamp((fract(turn)-0.86)/0.14,0.0,1.0)*1.25-0.25*at.x/u_res.x; float next=step(at.x/u_res.x+speckle(id)*0.12,wipe*1.02);
    lamp=max(lamp,scene(mod(now+next,4.0),g,id,tt)*exp(-float(k)*0.75)); }
  lamp=clamp(lamp+near(at,u_pointerRadius)*0.8,0.0,1.0); lamp=floor(lamp*u_steps+0.35)/u_steps;
  color=vec4(lamp);
}`;

// The lamps themselves, round, with a glow around the bright ones.
const MARKS = `
uniform float u_cellSize; uniform float u_dotSize; uniform float u_offOpacity; uniform float u_accentShare; uniform float u_halo; uniform float u_opacity;
void main(){
  float cell=u_cellSize*u_dpr; vec2 id=floor(gl_FragCoord.xy/cell); vec2 at=(id+0.5)*cell; float lamp=texelFetch(u_field,ivec2(id),0).r;
  float d=distance(gl_FragCoord.xy,at)/cell; float r=u_dotSize*0.5; float w=0.75/cell; float disc=1.0-smoothstep(r-w,r+w,d);
  float glow=lamp*lamp*u_halo*exp(-d*d*9.0); float hot=smoothstep(1.0-u_accentShare,1.0-u_accentShare+0.08,lamp*0.999);
  vec3 c=mix(u_color,u_accent,hot); float a=clamp(disc*(u_offOpacity+lamp*u_opacity)+glow*0.35,0.0,1.0); color=vec4(c*a,a);
}`;

const matrixScene = layeredScene<MatrixSettings>(LAMPS, MARKS, 0.7, ({ cellSize }) => cellSize);

/** A wall of round lamps showing waves, bars, clouds and stripes in turn, behind content. */
export function MatrixBackground({
  className,
  color = MATRIX_BACKGROUND_DEFAULTS.color,
  accentColor = MATRIX_BACKGROUND_DEFAULTS.accentColor,
  speed = MATRIX_BACKGROUND_DEFAULTS.speed,
  interactive = MATRIX_BACKGROUND_DEFAULTS.interactive,
  cellSize = MATRIX_BACKGROUND_DEFAULTS.cellSize,
  dotSize = MATRIX_BACKGROUND_DEFAULTS.dotSize,
  offOpacity = MATRIX_BACKGROUND_DEFAULTS.offOpacity,
  steps = MATRIX_BACKGROUND_DEFAULTS.steps,
  sceneDuration = MATRIX_BACKGROUND_DEFAULTS.sceneDuration,
  scale = MATRIX_BACKGROUND_DEFAULTS.scale,
  accentShare = MATRIX_BACKGROUND_DEFAULTS.accentShare,
  halo = MATRIX_BACKGROUND_DEFAULTS.halo,
  opacity = MATRIX_BACKGROUND_DEFAULTS.opacity,
  pointerRadius = MATRIX_BACKGROUND_DEFAULTS.pointerRadius,
}: MatrixBackgroundProps) {
  return (
    <PassesLayer
      slot="matrix-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ speed, interactive, cellSize, dotSize, offOpacity, steps, sceneDuration, scale, accentShare, halo, opacity, pointerRadius }}
      scene={matrixScene}
    />
  );
}
