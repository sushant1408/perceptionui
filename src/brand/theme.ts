export type Theme = "dark" | "light";
/** What the visitor picked: a theme, or "system" to follow the computer. */
export type ThemeChoice = "system" | Theme;

export const THEME_STORAGE_KEY = "theme";
/** Fired on this page when the choice changes, since `storage` events only reach other tabs. */
export const THEME_CHANGE_EVENT = "perception:theme";

const DARK_QUERY = "(prefers-color-scheme: dark)";

/** The saved choice. First visits, and anything unrecognized, get dark: the site's default. */
export function resolveChoice(stored: string | null): ThemeChoice {
  return stored === "light" || stored === "system" ? stored : "dark";
}

/** The theme a choice shows: System follows the computer. */
export function resolveTheme(choice: ThemeChoice, prefersDark: boolean): Theme {
  return choice === "system" ? (prefersDark ? "dark" : "light") : choice;
}

export const prefersDark = () => matchMedia(DARK_QUERY).matches;

/**
 * Inlined in <head> so the theme is set before first paint. Mirrors resolveChoice and resolveTheme,
 * and survives storage that throws (blocked cookies, some privacy modes). Also sets the `dark` class,
 * which shadcn-style components and Fumadocs key their dark styles on.
 */
export const themeScript = `(function(){var c;try{c=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)})}catch(e){}var t=c==="light"?"light":c==="system"?(matchMedia(${JSON.stringify(DARK_QUERY)}).matches?"dark":"light"):"dark";var r=document.documentElement;r.dataset.theme=t;r.classList.toggle("dark",t==="dark")})()`;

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

// A choice storage refused to keep, so it still holds for this page view.
let unsaved: ThemeChoice | null = null;

/** The saved choice, or the one storage refused this page view. */
export function readChoice(): ThemeChoice {
  if (unsaved) return unsaved;
  try {
    return resolveChoice(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "dark";
  }
}

/** Shows the choice now and remembers it when storage allows. */
export function applyChoice(choice: ThemeChoice): void {
  showTheme(resolveTheme(choice, prefersDark()));
  try {
    localStorage.setItem(THEME_STORAGE_KEY, choice);
    unsaved = null;
  } catch {
    unsaved = choice;
  }
  dispatchEvent(new Event(THEME_CHANGE_EVENT));
}
