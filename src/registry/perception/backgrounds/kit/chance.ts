/** A number from 0 to 1 for an index, the same every time, so the server and the browser draw the same thing. */
export function chance(seed: number, index: number) {
  let hash = Math.imul(index + 1, 374761393) ^ Math.imul(Math.round(seed) + 11, 668265263);
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  hash = Math.imul(hash ^ (hash >>> 15), 1103515245);
  return ((hash ^ (hash >>> 16)) >>> 0) / 2 ** 32;
}
