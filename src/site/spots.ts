import type { Theme } from "@/brand/theme";

/** The theme of whatever is under the header, when it isn't the page's own. This site has no section with a theme of its own. */
export function useThemeUnderBar(): Theme | undefined {
  return undefined;
}
