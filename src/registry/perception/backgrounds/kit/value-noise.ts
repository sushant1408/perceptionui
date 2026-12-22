/** A smooth 3D value noise in JS, -1..1, for the canvas backgrounds. */
export function noise3(x: number, y: number, z: number) {
  const fx = Math.floor(x), fy = Math.floor(y), fz = Math.floor(z);
  const ux = x - fx, uy = y - fy, uz = z - fz;
  const s = (t: number) => t * t * (3 - 2 * t);
  const h = (i: number, j: number, k: number) => {
    const n = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453;
    return (n - Math.floor(n)) * 2 - 1;
  };
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const sx = s(ux), sy = s(uy), sz = s(uz);
  const a = lerp(lerp(h(fx, fy, fz), h(fx + 1, fy, fz), sx), lerp(h(fx, fy + 1, fz), h(fx + 1, fy + 1, fz), sx), sy);
  const b = lerp(lerp(h(fx, fy, fz + 1), h(fx + 1, fy, fz + 1), sx), lerp(h(fx, fy + 1, fz + 1), h(fx + 1, fy + 1, fz + 1), sx), sy);
  return lerp(a, b, sz);
}
