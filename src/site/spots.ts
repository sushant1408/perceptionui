import type { Theme } from "@/brand/theme";

/*
 * Places on a page that the header knows about: sections with a theme of their own, and addresses
 * that scroll rather than load. This site has none.
 */

/** The theme of whatever is under the header, when it isn't the page's own. */
export function useThemeUnderBar(): Theme | undefined {
  return undefined;
}

/** Whether an address is a place on the page showing now. */
export const isSpot: (href: string) => boolean = () => false;

/** Scrolls to it. */
export const goToSpot: (href: string) => void = () => {};
