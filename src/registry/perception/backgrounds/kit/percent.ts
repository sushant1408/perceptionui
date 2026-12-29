/** A share as a CSS percentage: 0.5 is `50%`. */
export const percent = (share: number) => `${Number((share * 100).toFixed(3))}%`;
