"use client";

import { useEffect, useLayoutEffect } from "react";
import { prefersDark, readChoice, resolveChoice, resolveTheme, showTheme, THEME_STORAGE_KEY } from "@/brand/theme";

/**
 * Keeps the page's theme current: on System it follows the computer, and a choice made in another tab, or
 * in the docs page around a framed example, shows here too. Mounted once, in the root layout.
 */
export function ThemeFollow() {
  // A page the browser draws by itself, as it does for a 404 raised inside the docs, never ran the script
  // in <head>: React doesn't run a script it draws. So the saved choice is shown here, before that first paint.
  useLayoutEffect(() => {
    const theme = resolveTheme(readChoice(), prefersDark());
    if (document.documentElement.dataset.theme !== theme) showTheme(theme);
  }, []);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onComputer = () => {
      if (readChoice() === "system") showTheme(resolveTheme("system", prefersDark()));
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY) showTheme(resolveTheme(resolveChoice(event.newValue), prefersDark()));
    };
    media.addEventListener("change", onComputer);
    window.addEventListener("storage", onStorage);
    return () => {
      media.removeEventListener("change", onComputer);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return null;
}
