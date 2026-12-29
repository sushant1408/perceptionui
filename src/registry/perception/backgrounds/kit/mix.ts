import { percent } from "./percent";

/** `share` of one color mixed into another. */
export const mix = (color: string, share: number, into: string) => `color-mix(in oklab, ${color} ${percent(share)}, ${into})`;
