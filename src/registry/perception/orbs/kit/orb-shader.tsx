import { createShader } from "../../backgrounds/kit/shader";
import { type OrbFrame, OrbLayer, type OrbLayerProps, RADIUS } from "./orb-layer";

type Uniforms = Record<string, number | readonly number[]>;

/**
 * Before every orb's shader. `at()` is the pixel in orb radii from the middle and `px` one device
 * pixel in the same units. `u_b0` to `u_b3` are the 16 pitch bands, low to high.
 */
const HEAD = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 u_res;
uniform float u_level, u_grow;
uniform vec4 u_b0, u_b1, u_b2, u_b3;
uniform vec3 u_c0, u_c1, u_c2;
#define R (min(u_res.x,u_res.y)*${RADIUS.toFixed(3)}*u_grow)
#define px (1.0/R)
vec2 at(){ return (gl_FragCoord.xy-0.5*u_res)/R; }
`;

/** An orb drawn by one fragment shader. `create` makes what gives its uniforms each frame. */
export function ShaderOrb<P>({ fragment, create, ...props }: OrbLayerProps<P> & {
  fragment: string;
  create: (canvas: HTMLCanvasElement, read: () => P) => { uniforms(frame: OrbFrame): Uniforms; dispose?(): void };
}) {
  return (
    <OrbLayer
      {...props}
      setup={(canvas, read) => {
        const program = createShader(canvas, HEAD + fragment);
        if (!program) return null;
        const scene = create(canvas, read);
        return {
          frame(frame) {
            const { bands, level } = frame.sound;
            program.set("u_res", [canvas.width, canvas.height]);
            program.set("u_level", level);
            program.set("u_grow", frame.grow);
            for (let i = 0; i < 4; i++) program.set(`u_b${i}`, [...bands.subarray(i * 4, i * 4 + 4)]);
            frame.colors.forEach((color, i) => program.set(`u_c${i}`, color));
            for (const [name, value] of Object.entries(scene.uniforms(frame))) program.set(name, value);
            program.draw();
          },
          dispose() {
            scene.dispose?.();
            program.dispose();
          },
        };
      }}
    />
  );
}
