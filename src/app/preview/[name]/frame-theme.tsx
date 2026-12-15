"use client";

import { useEffect } from "react";
import { resolveTheme, showTheme, THEME_STORAGE_KEY } from "@/brand/theme";

/**
 * Keeps a framed example in the docs' theme. The theme toggle writes to storage, and the browser
 * tells every other page of the site, this frame included, which then shows the same theme.
 */
export function FrameTheme() {
  useEffect(() => {
    function follow(event: StorageEvent) {
      if (event.key === THEME_STORAGE_KEY) showTheme(resolveTheme(event.newValue));
    }
    window.addEventListener("storage", follow);
    return () => window.removeEventListener("storage", follow);
  }, []);
  return null;
}
