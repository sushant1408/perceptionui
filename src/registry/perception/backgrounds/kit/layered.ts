import { GLSL_NOISE } from "./glsl-noise";
import type { Passes, Target } from "./passes";
import type { PassesScene } from "./passes-layer";
import { trackPointer } from "./pointer";

const LAYERED_HEAD = `
uniform vec2 u_res; uniform float u_time; uniform float u_dpr; uniform vec2 u_pointer; uniform float u_present;
uniform vec3 u_color; uniform vec3 u_accent; uniform vec3 u_secondary; uniform sampler2D u_field;
${GLSL_NOISE}
float speckle(vec2 v){ uvec2 q=uvec2(ivec2(v)); q=q*1664525u+1013904223u; q.x+=q.y*1664525u; q.y+=q.x*1664525u; q^=q>>16u; q.x+=q.y*1664525u; q.y+=q.x*1664525u; return float(q.x^(q.x>>16u))/4294967295.0; }
float near(vec2 at,float r){ return r>0.0?u_present*exp(-pow(distance(at,u_pointer)/(r*u_dpr),2.0)):0.0; }
`;

/**
 * Soft shapes under sharp marks. `shapes` works out the slow, smooth part on a small texture, one
 * texel for every `texel` pixels, where noise is cheap; `marks` reads it from `u_field` and draws the
 * grain, pixels or lines at full size. `u_time` runs at `rate`. Every number in the settings arrives as a uniform of the same name, such as `u_lineGap`.
 */
export const layeredScene =
  <P extends { interactive: boolean }>(shapes: string, marks: string, rate: number, texel: (settings: P) => number = () => 6) =>
  (passes: Passes, canvas: HTMLCanvasElement, read: () => P): PassesScene => {
    const pointer = trackPointer(canvas);
    const shape = passes.pass(LAYERED_HEAD + shapes);
    const mark = passes.pass(LAYERED_HEAD + marks);
    let field: Target | undefined;
    const fit = (width: number, height: number) => {
      const size = texel(read());
      const cols = Math.max(2, Math.ceil(width / size));
      const rows = Math.max(2, Math.ceil(height / size));
      if (field?.width === cols && field.height === rows) return field;
      if (field) passes.free(field);
      return (field = passes.target(cols, rows));
    };
    return {
      resize({ width, height }) {
        fit(width, height);
      },
      frame(t, _dt, { width, height, dpr }, { color, accent, secondary }, real) {
        const settings = read();
        const soft = fit(width, height);
        pointer.ease(real, 8);
        const on = settings.interactive && pointer.p.on > 0.01 ? pointer.p.on : 0;
        const uniforms: Record<string, number | readonly number[]> = {
          u_res: [canvas.width, canvas.height],
          u_time: t * rate,
          u_dpr: dpr,
          u_present: on,
          u_pointer: on ? [pointer.p.sx * dpr, canvas.height - pointer.p.sy * dpr] : [-99999, -99999],
          u_color: color,
          u_accent: accent,
          u_secondary: secondary,
        };
        for (const [name, value] of Object.entries(settings)) if (typeof value === "number") uniforms[`u_${name}`] = value;
        shape(uniforms, soft);
        mark({ ...uniforms, u_field: soft });
      },
      dispose() {
        if (field) passes.free(field);
        pointer.dispose();
      },
    };
  };
