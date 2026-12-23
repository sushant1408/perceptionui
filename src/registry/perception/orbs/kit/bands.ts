/** How loud the pitch at `x` is, from 0 (low) to 1 (high), eased between bands. */
export function bandAt(bands: Float32Array, x: number) {
  const at = Math.min(1, Math.max(0, x)) * (bands.length - 1);
  const i = Math.floor(at);
  const k = at - i;
  return bands[i] + ((bands[i + 1] ?? bands[i]) - bands[i]) * k * k * (3 - 2 * k);
}
