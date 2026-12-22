"use client";

import { useSyncExternalStore } from "react";
import { subscribeTheme } from "@/components/site/reveal";
import { resolveColor } from "@/registry/perception/backgrounds/kit/colors";

const seen = new Map<string, string>();

/** The hex a CSS color, such as a theme variable, has in the theme showing now. */
function readHex(css: string) {
  if (css.startsWith("#")) return css;
  const key = `${document.documentElement.dataset.theme} ${css}`;
  let hex = seen.get(key);
  if (!hex) {
    const channels = resolveColor(document.body, css).map((n) => Math.round(n * 255).toString(16).padStart(2, "0"));
    seen.set(key, (hex = `#${channels.join("")}`));
  }
  return hex;
}

/** That hex, following theme switches. `null` on the server, which can't know the visitor's theme. */
export function useThemeHex(css: string) {
  return useSyncExternalStore(subscribeTheme, () => readHex(css), () => null);
}
