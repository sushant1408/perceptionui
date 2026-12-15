export type Theme = "dark" | "light";

export const THEME_STORAGE_KEY = "theme";

/** Dark unless the visitor explicitly chose light. Anything else stored counts as dark. */
export function resolveTheme(stored: string | null): Theme {
  return stored === "light" ? "light" : "dark";
}

/**
 * Inlined in <head> so the theme is set before first paint. Mirrors resolveTheme,
 * and survives storage that throws (blocked cookies, some privacy modes). Also sets the
 * `dark` class, which shadcn-style components and Fumadocs key their dark styles on.
 */
export const themeScript = `(function(){var t="dark";try{if(localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)})==="light")t="light"}catch(e){}var r=document.documentElement;r.dataset.theme=t;r.classList.toggle("dark",t==="dark")})()`;

/** Shows a theme on this document without remembering it, suppressing color transitions while swapping. */
export function showTheme(theme: Theme): void {
  const root = document.documentElement;
  root.setAttribute("data-theme-switching", "");
  root.dataset.theme = theme;
  root.classList.toggle("dark", theme === "dark");
  requestAnimationFrame(() =>
    requestAnimationFrame(() => root.removeAttribute("data-theme-switching")),
  );
}

/** Switches theme now and remembers it when storage allows. */
export function applyTheme(theme: Theme): void {
  showTheme(theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage unavailable: the switch still applies for this page view.
  }
}
