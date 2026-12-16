import { useSyncExternalStore } from "react";
import { FAVORITES_STORAGE_KEY, parseFavorites } from "./favorites-script";

export { FAVORITES_STORAGE_KEY, favoritesScript, parseFavorites } from "./favorites-script";

// When storage refuses a write, the list lives here for the rest of the page's life.
let unsaved: string | null = null;
let lastRaw: string | null | undefined;
let lastList: string[] = [];
const listeners = new Set<() => void>();

function readRaw(): string | null {
  if (unsaved !== null) return unsaved;
  try {
    return localStorage.getItem(FAVORITES_STORAGE_KEY);
  } catch {
    return null;
  }
}

// The same array until the stored value changes, as useSyncExternalStore needs.
function snapshot(): string[] {
  const raw = readRaw();
  if (raw !== lastRaw) {
    lastRaw = raw;
    lastList = parseFavorites(raw);
  }
  return lastList;
}

function onStorage(event: StorageEvent) {
  if (event.key !== null && event.key !== FAVORITES_STORAGE_KEY) return;
  unsaved = null; // another tab wrote, so storage works again
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

function write(list: string[]) {
  const raw = JSON.stringify(list);
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, raw);
    unsaved = null;
  } catch {
    unsaved = raw;
  }
  for (const listener of listeners) listener();
}

/** The saved slugs, shared by every heart on the page. Null on the server and until the page hydrates. */
export function useFavorites(): string[] | null {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}

/** Saves the slug, or removes it when it's saved. Returns whether it's saved now. */
export function toggleFavorite(slug: string): boolean {
  const list = snapshot();
  const saved = !list.includes(slug);
  write(saved ? [...list, slug] : list.filter((item) => item !== slug));
  return saved;
}

export function removeFavorite(slug: string) {
  write(snapshot().filter((item) => item !== slug));
}

/** Puts back a slug removed a moment ago, as Undo does. */
export function restoreFavorite(slug: string) {
  const list = snapshot();
  if (!list.includes(slug)) write([...list, slug]);
}
