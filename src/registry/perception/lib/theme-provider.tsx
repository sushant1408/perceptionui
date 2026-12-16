"use client";

import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";

const MEDIA = "(prefers-color-scheme: dark)";
const CHANGE = "theme-provider:change";

// A choice storage refused to keep, per storage key, so it still holds for this page view.
const chosen = new Map<string, string>();

export type ThemeProviderProps = {
  children: ReactNode;
  /** The theme before the visitor picks one. @defaultValue "system" */
  defaultTheme?: string;
  /** The localStorage key the choice is kept under. @defaultValue "theme" */
  storageKey?: string;
  /** The themes besides system. A theme other than light and dark sets `data-theme` and counts as light. @defaultValue ["light", "dark"] */
  themes?: string[];
  /** Offer "system", which follows the computer's setting. @defaultValue true */
  enableSystem?: boolean;
  /** Turn transitions off for the moment the theme changes, so colors don't fade one by one. @defaultValue false */
  disableTransitionOnChange?: boolean;
};

type ThemeContextValue = {
  theme: string | undefined;
  resolvedTheme: "light" | "dark" | undefined;
  setTheme: (theme: string) => void;
  themes: string[];
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function read(key: string): string | null {
  if (chosen.has(key)) return chosen.get(key)!;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

const systemDark = () => window.matchMedia(MEDIA).matches;

/** Puts the resolved theme on <html>: the .dark class, color-scheme, and data-theme. */
function apply(theme: string, resolved: "light" | "dark", disableTransition: boolean) {
  const root = document.documentElement;
  let style: HTMLStyleElement | undefined;
  if (disableTransition) {
    style = document.createElement("style");
    style.textContent = "*,*::before,*::after{transition:none!important}";
    document.head.append(style);
  }
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
  root.dataset.theme = theme === "system" ? resolved : theme;
  if (style) {
    // Make the browser apply the new colors before transitions come back.
    window.getComputedStyle(document.body).getPropertyValue("color");
    const added = style;
    setTimeout(() => added.remove(), 1);
  }
}

/** Keeps the theme on <html>, in storage, and in step with the computer and other tabs. */
function ThemeProvider({
  children,
  enableSystem = true,
  defaultTheme = enableSystem ? "system" : "light",
  storageKey = "theme",
  themes: offered = ["light", "dark"],
  disableTransitionOnChange = false,
}: ThemeProviderProps) {
  const themes = useMemo(() => (enableSystem ? [...offered, "system"] : offered), [enableSystem, offered]);

  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(MEDIA);
      const onStorage = (event: StorageEvent) => {
        if (event.key !== storageKey) return;
        chosen.delete(storageKey);
        onChange();
      };
      media.addEventListener("change", onChange);
      window.addEventListener("storage", onStorage);
      window.addEventListener(CHANGE, onChange);
      return () => {
        media.removeEventListener("change", onChange);
        window.removeEventListener("storage", onStorage);
        window.removeEventListener(CHANGE, onChange);
      };
    },
    [storageKey],
  );

  // One string, so React compares a value instead of a new object on every read.
  const snapshot = useSyncExternalStore(
    subscribe,
    () => {
      const stored = read(storageKey);
      const theme = stored && themes.includes(stored) ? stored : defaultTheme;
      const resolved = theme === "system" ? (systemDark() ? "dark" : "light") : theme === "dark" ? "dark" : "light";
      return `${theme}|${resolved}`;
    },
    () => undefined,
  );
  const [theme, resolvedTheme] = snapshot ? (snapshot.split("|") as [string, "light" | "dark"]) : [undefined, undefined];

  useLayoutEffect(() => {
    if (theme && resolvedTheme) apply(theme, resolvedTheme, disableTransitionOnChange);
  }, [theme, resolvedTheme, disableTransitionOnChange]);

  const setTheme = useCallback(
    (next: string) => {
      try {
        localStorage.setItem(storageKey, next);
        chosen.delete(storageKey);
      } catch {
        // Private mode or blocked storage: the choice still holds for this page view.
        chosen.set(storageKey, next);
      }
      window.dispatchEvent(new Event(CHANGE));
    },
    [storageKey],
  );

  const value = useMemo(() => ({ theme, resolvedTheme, setTheme, themes }), [theme, resolvedTheme, setTheme, themes]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** The chosen theme, the theme on screen, and a way to change it. Both are `undefined` until hydration. */
function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}

/**
 * A script to inline in <head>, before anything paints. It puts the stored theme on <html> the same
 * way ThemeProvider does, so the first frame is already right.
 */
function themeScript(storageKey = "theme", defaultTheme = "system", themes: string[] = ["light", "dark", "system"]): string {
  const args = [storageKey, defaultTheme, themes].map((arg) => JSON.stringify(arg)).join(",");
  return `(function(k,d,o){var t;try{t=localStorage.getItem(k)}catch(e){}if(!t||o.indexOf(t)<0)t=d;var r=t==="system"?(matchMedia(${JSON.stringify(MEDIA)}).matches?"dark":"light"):t==="dark"?"dark":"light";var h=document.documentElement;h.classList.toggle("dark",r==="dark");h.style.colorScheme=r;h.dataset.theme=t==="system"?r:t})(${args})`;
}

export { ThemeProvider, useTheme, themeScript };
