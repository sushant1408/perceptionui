import { percent } from "./percent";

/** A color at part strength, over whatever is behind it. */
export const fade = (color: string, share: number) => `color-mix(in oklab, ${color} ${percent(share)}, transparent)`;
