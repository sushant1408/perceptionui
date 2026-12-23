/** How far from the middle anything may reach, in orb radii, before the canvas would cut it off. */
export const REACH = 1.36;

/** Eases `x` toward `limit` instead of past it. */
export const within = (x: number, limit: number) => (limit <= 0 ? 0 : limit * Math.tanh(x / limit));
