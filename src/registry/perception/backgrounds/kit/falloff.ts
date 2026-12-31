/**
 * How a pool of color fades from its center to its edge, as pairs of [strength, distance], both from 0
 * to 1. It eases at both ends, so no edge shows. Less softness keeps more of the middle solid.
 */
export const falloff = (softness: number): [number, number][] => {
  const solid = (1 - softness) * 0.8;
  return [0, 1, 2, 3, 4, 5, 6].map((step) => {
    const t = step / 6;
    return [1 - t * t * (3 - 2 * t), solid + (1 - solid) * t];
  });
};
