"use client";

import { useEffect } from "react";
import { prefersDark, readChoice, resolveChoice, resolveTheme, showTheme, THEME_STORAGE_KEY } from "@/brand/theme";

/**
 * Keeps the page's theme current after load: on System it follows the computer, and a choice made in
 * another tab, or in the docs page around a framed example, shows here too. Mounted once, in the root layout.
 */
export function ThemeFollow() {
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
