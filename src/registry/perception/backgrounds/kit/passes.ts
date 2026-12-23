export type Target = { texture: WebGLTexture; frame: WebGLFramebuffer; width: number; height: number };
type PassValue = number | readonly number[] | Target;

const PASS_VERTEX = `#version 300 es
in vec2 p; out vec2 uv; void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

/**
 * Several WebGL2 shader passes that can write to textures and read them back. Null when the browser has no WebGL2 or can't draw into float textures. A fragment shader
 * gets `uv` and writes `color`; one that fails to compile throws, since that's a bug.
 */
export function createPasses(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  // Frees everything with the context itself, so remounts don't run into the browser's context cap.
  const dispose = () => gl.getExtension("WEBGL_lose_context")?.loseContext();
  if (!(gl.getExtension("EXT_color_buffer_float") ?? gl.getExtension("EXT_color_buffer_half_float"))) {
    dispose();
    return null;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const compile = (type: number, code: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader failed to compile");
    return s;
  };
  const free = (target: Target) => {
    gl.deleteTexture(target.texture);
    gl.deleteFramebuffer(target.frame);
  };
  /** An empty half-float texture to draw into, at least 1x1. */
  const target = (w: number, h: number): Target => {
    const width = Math.max(1, Math.round(w));
    const height = Math.max(1, Math.round(h));
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const frame = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { texture, frame, width, height };
  };
  return {
    target,
    free,
    /** A shader pass: `run(uniforms, to)`. Without `to` it draws on the canvas. */
    pass(fragment: string) {
      const program = gl.createProgram()!;
      gl.attachShader(program, compile(gl.VERTEX_SHADER, PASS_VERTEX));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float; precision highp sampler2D; in vec2 uv; out vec4 color;\n${fragment}`));
      gl.bindAttribLocation(program, 0, "p");
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "shader failed to link");
      const locations = new Map<string, WebGLUniformLocation | null>();
      return (uniforms: Record<string, PassValue>, to?: Target) => {
        gl.useProgram(program);
        let unit = 0;
        for (const [name, value] of Object.entries(uniforms)) {
          if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
          const at = locations.get(name);
          if (!at) continue;
          if (typeof value === "number") gl.uniform1f(at, value);
          else if ("texture" in value) {
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, value.texture);
            gl.uniform1i(at, unit++);
          } else if (value.length === 2) gl.uniform2fv(at, value);
          else gl.uniform3fv(at, value);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, to?.frame ?? null);
        gl.viewport(0, 0, to?.width ?? canvas.width, to?.height ?? canvas.height);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
    },
    dispose,
  };
}

export type Passes = NonNullable<ReturnType<typeof createPasses>>;
