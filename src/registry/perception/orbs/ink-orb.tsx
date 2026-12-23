"use client";

import { GLSL_NOISE } from "../backgrounds/kit/glsl-noise";
import type { OrbProps } from "./kit/orb-layer";
import { ShaderOrb } from "./kit/orb-shader";
import type { OrbVoiceState } from "./kit/voice";
import { withDefaults } from "./kit/with-defaults";

export type { OrbVoiceState };

export interface InkOrbProps extends OrbProps {
  /** The color of the first ink: any CSS color. @defaultValue "var(--muted-foreground)" */
  color?: string;
  /** The color of the second ink. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** The tint of the glass and its edge. @defaultValue "var(--foreground)" */
  glassColor?: string;
  /** How fine the ink's folds are, from 0.5 to 5. @defaultValue 1.7 */
  scale?: number;
  /** How tightly the ink winds around the middle, from 0 to 6. @defaultValue 1.8 */
  swirl?: number;
  /** How thick the ink is, from 0.5 to 24. @defaultValue 5.5 */
  density?: number;
  /** How much of the ball is left clear, from 0.2 to 1. @defaultValue 0.82 */
  clarity?: number;
  /** How softly the ink fades at its edges, from 0.02 to 1. @defaultValue 0.3 */
  softness?: number;
  /** How visible the glass is, from 0 to 2. @defaultValue 0.8 */
  glass?: number;
  /** How much a voice makes it grow, from 0 to 0.35. @defaultValue 0.06 */
  swell?: number;
  /** How much more ink a voice releases in the middle, from 0 to 2. @defaultValue 0.2 */
  plume?: number;
  /** How much faster a full voice makes the ink flow, as a multiple of its calm pace, from 0 to 20. @defaultValue 6 */
  stir?: number;
}

export const INK_ORB_DEFAULTS = {
  color: "var(--muted-foreground)",
  accentColor: "var(--primary)",
  glassColor: "var(--foreground)",
  speed: 1,
  voice: false,
  sensitivity: 1,
  attack: 45,
  release: 220,
  scale: 1.7,
  swirl: 1.8,
  density: 5.5,
  clarity: 0.82,
  softness: 0.3,
  glass: 0.8,
  swell: 0.06,
  plume: 0.2,
  stir: 6,
};

/** How far the ink moves per second at `speed={1}`. */
const RATE = 0.5;

const INK = `
uniform float u_phase, u_scale, u_swirl, u_density, u_clarity, u_softness, u_plume, u_swell, u_glass;
${GLSL_NOISE}
void main(){
  float big=1.0+u_swell*u_level;
  vec2 p=at()/big; float r=length(p);
  float inside=1.0-smoothstep(1.0-1.6*px,1.0,r);
  if(inside<=0.0){ o=vec4(0.0); return; }
  float z=sqrt(max(0.0,1.0-r*r));
  vec4 sum=vec4(0.0); const int N=26;
  float jitter=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))));
  for(int i=0;i<N;i++){
    float k=(float(i)+jitter)/float(N);
    vec3 q=vec3(p,mix(z,-z,k)); float len=length(q);
    float a=u_phase*0.4+u_swirl*(1.0-smoothstep(0.0,1.0,len));
    float s=sin(a), c=cos(a);
    q.xz=mat2(c,-s,s,c)*q.xz;
    vec3 w=q*u_scale;
    w+=0.55*sin(w.yzx*1.3+vec3(u_phase*0.5,-u_phase*0.4,u_phase*0.45));
    w+=0.28*sin(w.zxy*2.3+vec3(-u_phase*0.6,u_phase*0.5,u_phase*0.35));
    w.y-=u_phase*0.15;
    float broad=snoise(w*0.8), fine=snoise(w*1.7+4.0);
    // Sheets, not lumps: ink hangs in thin folded curtains where the noise crosses zero.
    float n=(1.0-abs(broad))*0.75+(1.0-abs(fine))*0.35;
    n+=u_plume*u_level*exp(-len*len*2.2)*0.3;
    float d=smoothstep(u_clarity,u_clarity+u_softness,n)*smoothstep(1.0,0.7,len);
    if(d<0.003)continue;
    float which=smoothstep(-0.35,0.55,sin(w.x*1.1-w.y*0.8+w.z*0.7+2.4));
    vec3 col=(mix(u_c0,u_c1,which)+0.3*which*(1.0-which))*(0.97+0.06*q.y)+0.04*(1.0-k);
    float al=1.0-exp(-d*u_density*(1.0+0.3*u_level)*max(z,0.1)*2.0/float(N));
    sum.rgb+=(1.0-sum.a)*al*min(col,1.0); sum.a+=(1.0-sum.a)*al;
    if(sum.a>0.985)break;
  }
  float rim=pow(1.0-z,2.4);
  float shell=u_glass*(0.05+0.4*rim*(0.55+0.45*p.y*-1.0));
  sum=vec4(sum.rgb+(1.0-sum.a)*shell*u_c2,sum.a+(1.0-sum.a)*shell);
  float ang=atan(p.y,p.x);
  float arc=smoothstep(0.028,0.0,abs(r-0.88))*smoothstep(0.62,0.0,abs(ang-2.25))*0.75+smoothstep(0.02,0.0,abs(r-0.9))*smoothstep(0.35,0.0,abs(ang+0.85))*0.35;
  arc*=u_glass; sum=vec4(mix(sum.rgb,vec3(1.0),arc),mix(sum.a,1.0,arc));
  o=sum*inside;
}`;

/** Two inks hanging in a glass ball. They drift at rest, and a voice stirs them. */
export function InkOrb(props: InkOrbProps) {
  const { className, onVoiceChange, color, accentColor, glassColor, speed, voice, sensitivity, attack, release, ...own } = withDefaults(INK_ORB_DEFAULTS, props);
  return (
    <ShaderOrb
      slot="ink-orb"
      {...{ className, onVoiceChange, speed, voice, sensitivity, attack, release }}
      colors={[color, accentColor, glassColor]}
      props={own}
      fragment={INK}
      create={(_canvas, read) => {
        let phase = 4;
        return {
          uniforms({ dt, sound }) {
            const { stir, ...ink } = read();
            phase += dt * RATE * (1 + stir * sound.level);
            return { u_phase: phase, u_scale: ink.scale, u_swirl: ink.swirl, u_density: ink.density, u_clarity: ink.clarity, u_softness: ink.softness, u_glass: ink.glass, u_swell: ink.swell, u_plume: ink.plume };
          },
        };
      }}
    />
  );
}
