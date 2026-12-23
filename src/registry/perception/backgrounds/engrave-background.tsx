"use client";

import { layeredScene } from "./kit/layered";
import { PassesLayer } from "./kit/passes-layer";

export interface EngraveBackgroundProps {
  /** Classes for the layer. It fills its nearest positioned parent; give that parent `relative`. */
  className?: string;
  /** The color of the lines: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the lines that catch the light. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How fast it moves, as a multiple of its natural pace, from 0 to 3. @defaultValue 1 */
  speed?: number;
  /** Whether it answers the pointer. @defaultValue true */
  interactive?: boolean;
  /** The space between two lines, in pixels, from 4 to 40. @defaultValue 9 */
  lineGap?: number;
  /** How much of that space a line fills in the light, from 0.02 to 0.6. @defaultValue 0.08 */
  thinWidth?: number;
  /** How much of that space a line fills in the shade, from 0.05 to 1. @defaultValue 0.5 */
  thickWidth?: number;
  /** How far the hills push the lines out of straight, in pixels, from 0 to 260. @defaultValue 60 */
  bend?: number;
  /** How many hills there are, from 0.2 to 5. Higher makes them smaller. @defaultValue 1.2 */
  scale?: number;
  /** How steep the hills look, from 0 to 3. @defaultValue 0.7 */
  relief?: number;
  /** Where the light comes from, in degrees, from -180 to 180. 0 is the right, 90 the top. @defaultValue 125 */
  lightAngle?: number;
  /** The angle of the lines, in degrees, from -90 to 90. @defaultValue 8 */
  angle?: number;
  /** How far into the shade a second set of lines reaches, from 0 to 1. @defaultValue 0.35 */
  crosshatch?: number;
  /** How strongly the accent color shows in the light, from 0 to 1. @defaultValue 0.15 */
  highlight?: number;
  /** How opaque the lines are, from 0.02 to 1. @defaultValue 0.2 */
  opacity?: number;
  /** How far around the pointer the ground swells, in pixels, from 0 to 500. At 0 it does nothing. @defaultValue 150 */
  pointerRadius?: number;
}

export const ENGRAVE_BACKGROUND_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  speed: 1,
  interactive: true,
  lineGap: 9,
  thinWidth: 0.08,
  thickWidth: 0.5,
  bend: 60,
  scale: 1.2,
  relief: 0.7,
  lightAngle: 125,
  angle: 8,
  crosshatch: 0.35,
  highlight: 0.15,
  opacity: 0.2,
  pointerRadius: 150,
} as const;

type EngraveSettings = Required<Omit<EngraveBackgroundProps, "className" | "color" | "accentColor">>;

// The height of the ground, and its slope across and up.
const SHAPES = `
uniform float u_scale;
void main(){ vec2 f=uv*u_res;
  vec2 p=f/min(u_res.x,u_res.y)*u_scale; float t=u_time; float e=0.02;
  #define LAND(q) (snoise(vec3(q,t))*0.75+snoise(vec3((q)*2.1+5.0,t*1.4))*0.2)
  float h=LAND(p); color=vec4(h,(LAND(p+vec2(e,0))-h)/e,(LAND(p+vec2(0,e))-h)/e,1.0);
}`;

// Lines that follow the ground, thicker in the shade, with a second set where it is darkest.
const MARKS = `
uniform float u_lineGap; uniform float u_thinWidth; uniform float u_thickWidth; uniform float u_bend; uniform float u_scale; uniform float u_relief; uniform float u_lightAngle; uniform float u_angle; uniform float u_crosshatch; uniform float u_highlight; uniform float u_opacity; uniform float u_pointerRadius;
void main(){
  float m=min(u_res.x,u_res.y); vec2 f=gl_FragCoord.xy;
  float dome=near(f,u_pointerRadius); vec3 s=texture(u_field,uv).rgb; float h=s.x+dome*0.9;
   vec2 to=(f-u_pointer)/max(1.0,u_pointerRadius*u_dpr); vec2 g=s.yz-(u_pointerRadius>0.0?dome*1.8*to*m/max(1.0,u_pointerRadius*u_dpr)/u_scale:vec2(0));
  vec3 n=normalize(vec3(-g*u_relief,1.0)); float a=radians(u_lightAngle); float lit=clamp(dot(n,normalize(vec3(cos(a),sin(a),0.9))),0.0,1.0); float dark=1.0-smoothstep(0.12,0.8,lit);
  float r=radians(u_angle); vec2 q=mat2(cos(r),-sin(r),sin(r),cos(r))*f; float gap=u_lineGap*u_dpr; float lift=h*u_bend*u_dpr;
  float c1=(q.y+lift)/gap; float w1=fwidth(c1); float half1=mix(u_thinWidth,u_thickWidth,dark)*0.5; float l1=1.0-smoothstep(half1-w1,half1+w1,abs(fract(c1)-0.5));
  float c2=(q.x*0.8+q.y*0.6-lift*0.7)/gap; float w2=fwidth(c2); float half2=mix(0.0,u_thickWidth*0.75,smoothstep(1.0-u_crosshatch,1.0-u_crosshatch+0.35,dark))*0.5; float l2=half2>0.01?1.0-smoothstep(half2-w2,half2+w2,abs(fract(c2)-0.5)):0.0;
  float line=max(l1,l2); float glint=smoothstep(1.0-u_highlight*0.5,1.0,lit); vec3 c=mix(u_color,u_accent,max(glint,dome*u_highlight)); float al=line*u_opacity*(0.7+0.3*dark+0.6*glint); color=vec4(c*al,al);
}`;

const engraveScene = layeredScene<EngraveSettings>(SHAPES, MARKS, 0.05);

/** Rolling hills shaded the way a banknote is, with nothing but lines, behind content. */
export function EngraveBackground({
  className,
  color = ENGRAVE_BACKGROUND_DEFAULTS.color,
  accentColor = ENGRAVE_BACKGROUND_DEFAULTS.accentColor,
  speed = ENGRAVE_BACKGROUND_DEFAULTS.speed,
  interactive = ENGRAVE_BACKGROUND_DEFAULTS.interactive,
  lineGap = ENGRAVE_BACKGROUND_DEFAULTS.lineGap,
  thinWidth = ENGRAVE_BACKGROUND_DEFAULTS.thinWidth,
  thickWidth = ENGRAVE_BACKGROUND_DEFAULTS.thickWidth,
  bend = ENGRAVE_BACKGROUND_DEFAULTS.bend,
  scale = ENGRAVE_BACKGROUND_DEFAULTS.scale,
  relief = ENGRAVE_BACKGROUND_DEFAULTS.relief,
  lightAngle = ENGRAVE_BACKGROUND_DEFAULTS.lightAngle,
  angle = ENGRAVE_BACKGROUND_DEFAULTS.angle,
  crosshatch = ENGRAVE_BACKGROUND_DEFAULTS.crosshatch,
  highlight = ENGRAVE_BACKGROUND_DEFAULTS.highlight,
  opacity = ENGRAVE_BACKGROUND_DEFAULTS.opacity,
  pointerRadius = ENGRAVE_BACKGROUND_DEFAULTS.pointerRadius,
}: EngraveBackgroundProps) {
  return (
    <PassesLayer
      slot="engrave-background"
      className={className}
      speed={speed}
      colors={{ color, accentColor }}
      props={{ speed, interactive, lineGap, thinWidth, thickWidth, bend, scale, relief, lightAngle, angle, crosshatch, highlight, opacity, pointerRadius }}
      scene={engraveScene}
    />
  );
}
