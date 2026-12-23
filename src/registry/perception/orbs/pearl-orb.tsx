"use client";

import { trackPointer } from "../backgrounds/kit/pointer";
import type { OrbProps } from "./kit/orb-layer";
import { ShaderOrb } from "./kit/orb-shader";
import type { OrbVoiceState } from "./kit/voice";
import { withDefaults } from "./kit/with-defaults";

export type { OrbVoiceState };

export interface PearlOrbProps extends OrbProps {
  /** The color of the light side: any CSS color. @defaultValue "oklch(0.985 0.03 110)" */
  color?: string;
  /** The color of the body. Pass your brand color. @defaultValue "var(--primary)" */
  accentColor?: string;
  /** How uneven its shape is at rest, from 0 to 0.2. At 0 it is a perfect ball. @defaultValue 0.06 */
  wobble?: number;
  /** How many swells its shape has, from 0.5 to 5. @defaultValue 1.5 */
  detail?: number;
  /** How far the light side reaches over the body, from 0 to 1. @defaultValue 0.9 */
  sheen?: number;
  /** How glossy it is, from 0 to 2. @defaultValue 1 */
  gloss?: number;
  /** How far its light leans toward the pointer, from 0 to 2. At 0 it ignores the pointer. @defaultValue 0.9 */
  follow?: number;
  /** How much a voice makes it grow, from 0 to 0.35. @defaultValue 0.13 */
  swell?: number;
  /** How much a voice ripples its shape, from 0 to 0.5. @defaultValue 0.2 */
  ripple?: number;
  /** How much faster a full voice makes it flow, as a multiple of its calm pace, from 0 to 10. @defaultValue 3 */
  stir?: number;
}

export const PEARL_ORB_DEFAULTS = {
  color: "oklch(0.985 0.03 110)",
  accentColor: "var(--primary)",
  speed: 1,
  voice: false,
  sensitivity: 1,
  attack: 45,
  release: 220,
  wobble: 0.06,
  detail: 1.5,
  sheen: 0.9,
  gloss: 1,
  follow: 0.9,
  swell: 0.13,
  ripple: 0.2,
  stir: 3,
};

/** Shape changes per second at `speed={1}`. */
const RATE = 0.55;

const PEARL = `
uniform vec2 u_look;
uniform float u_phase, u_wobble, u_detail, u_swell, u_ripple, u_gloss, u_sheen;
float bump(vec3 p){
  vec3 q=p*u_detail; float t=u_phase;
  q+=0.7*sin(q.yzx*1.2+vec3(t,t*0.8,-t*0.9));
  float slow=(sin(q.x+t*0.6)*sin(q.y-t*0.7)+0.6*sin(q.z*1.1+t*0.5))*u_wobble;
  float low=dot(u_b0,vec4(0.25)), mid=dot(u_b1+u_b2,vec4(0.125)), high=dot(u_b2+u_b3,vec4(0.125));
  float w=1.1*low*sin(p.x*2.2+t*1.6)*sin(p.y*2.5-t*1.3)+0.9*mid*sin(p.y*3.6+p.z*2.0-t*2.2)*sin(p.x*3.3+t*1.9)+0.45*high*sin(p.x*5.6+p.y*2.0+t*2.8)*sin(p.y*5.2-p.z*3.0-t*2.4);
  return slow+w*u_ripple;
}
// Past a point it grows less and less, so it never reaches the canvas's edge and gets cut flat.
float reach(float x){ return x<0.22?x:0.22+0.12*tanh((x-0.22)/0.12); }
float map(vec3 p){ return length(p)-1.0-reach(u_swell*u_level+bump(p)); }
void main(){
  vec2 p=at();
  if(dot(p,p)>1.95){ o=vec4(0.0); return; }
  vec3 q=vec3(p,1.5); float near=9.0; bool hit=false;
  for(int i=0;i<72;i++){ float d=map(q); near=min(near,d); if(d<0.002){hit=true;break;} q.z-=d*0.5; if(q.z<-1.2)break; }
  float a=hit?1.0:1.0-smoothstep(0.0,2.2*px,near);
  if(a<=0.0){ o=vec4(0.0); return; }
  vec2 e=vec2(1.0,-1.0)*0.004;
  vec3 n=normalize(e.xyy*map(q+e.xyy)+e.yyx*map(q+e.yyx)+e.yxy*map(q+e.yxy)+e.xxx*map(q+e.xxx));
  vec2 l=u_look;
  vec3 L=normalize(vec3(-0.45+l.x,0.75+l.y,0.8));
  float lit=clamp(0.5+0.5*dot(n,L),0.0,1.0), fres=pow(1.0-clamp(n.z,0.0,1.0),2.6);
  vec3 at0=normalize(q);
  float side0=dot(at0,normalize(vec3(0.72,-0.62,0.18)))+0.16*sin(at0.x*2.2+at0.y*3.1+u_phase*0.5);
  float film=clamp((smoothstep(-0.35,0.95,side0)+fres*0.55)*u_sheen,0.0,1.0);
  // The lift keeps the middle of the blend bright instead of muddy.
  vec3 c=mix(u_c1,u_c0,film)+0.36*film*(1.0-film);
  c*=mix(0.8,1.03,smoothstep(0.0,0.9,lit));
  vec3 h=normalize(L+vec3(0.0,0.0,1.0)), side=normalize(vec3(0.86,0.5,0.0));
  // A long soft window, not a spotlight: wide one way, narrow the other, with feathered edges.
  // It follows the ball more than the ripples, or a loud voice folds it into a square.
  vec3 g=normalize(mix(at0,n,0.35));
  float w1=dot(g-h,side), w2=length(g-h-side*w1);
  float window=smoothstep(0.42,0.1,abs(w1))*smoothstep(0.15,0.03,w2);
  float haze=pow(max(dot(n,h),0.0),9.0);
  float under=pow(max(dot(n,normalize(vec3(0.5,-0.85,0.15))),0.0),5.0);
  c=mix(c,vec3(1.0),clamp(u_gloss*(haze*0.3+window*0.62+under*0.22+fres*0.18),0.0,1.0));
  o=vec4(min(c,1.0)*a,a);
}`;

/** A glossy droplet, lit from above. It flows slowly at rest, and swells and ripples with a voice. */
export function PearlOrb(props: PearlOrbProps) {
  const { className, onVoiceChange, color, accentColor, speed, voice, sensitivity, attack, release, ...own } = withDefaults(PEARL_ORB_DEFAULTS, props);
  return (
    <ShaderOrb
      slot="pearl-orb"
      {...{ className, onVoiceChange, speed, voice, sensitivity, attack, release }}
      colors={[color, accentColor]}
      props={own}
      fragment={PEARL}
      create={(canvas, read) => {
        const pointer = trackPointer(canvas);
        const look = { x: 0, y: 0 };
        let phase = 4;
        return {
          uniforms({ dt, real, still, sound, width, height }) {
            const { follow, stir, ...shape } = read();
            phase += dt * RATE * (1 + stir * sound.level);
            // Where the pointer is from the middle, up to 1 an orb's width away.
            const aim = (at: number, size: number) => (pointer.p.present && !still && size ? Math.max(-1, Math.min(1, (at - size / 2) / size)) : 0);
            const k = 1 - Math.exp(-real * 7);
            look.x += (aim(pointer.p.x, width) - look.x) * k;
            look.y += (aim(pointer.p.y, height) - look.y) * k;
            return { u_phase: phase, u_look: [look.x * follow, -look.y * follow], u_wobble: shape.wobble, u_detail: shape.detail, u_sheen: shape.sheen, u_gloss: shape.gloss, u_swell: shape.swell, u_ripple: shape.ripple };
          },
          dispose: pointer.dispose,
        };
      }}
    />
  );
}
