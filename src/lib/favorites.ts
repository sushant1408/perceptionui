import { useSyncExternalStore } from "react";

/** The components a visitor saved, as slugs, kept in this browser only. */
export const FAVORITES_STORAGE_KEY = "favorites";

const SLUG = /^[a-z0-9-]+$/;

/** Valid, unique slugs in stored order. Anything else (bad JSON, other shapes, unsafe strings) is dropped. */
export function parseFavorites(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((item): item is string => typeof item === "string" && SLUG.test(item)))];
  } catch {
    return [];
  }
}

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

/**
 * Inlined in <head>. React only knows the favorites once the page's JavaScript runs, so this writes
 * a style before first paint: saved hearts get --saved:1 and the header count gets --count. After
 * hydration React sets both inline, which wins. Parses with the same rules as parseFavorites, so a
 * crafted value can't reach the CSS.
 */
export const favoritesScript = `(function(){try{var v=JSON.parse(localStorage.getItem(${JSON.stringify(
  FAVORITES_STORAGE_KEY,
)})||"[]");if(!Array.isArray(v))return;var s={},c="",n=0;for(var i=0;i<v.length;i++){var x=v[i];if(typeof x==="string"&&/^[a-z0-9-]+$/.test(x)&&!s[x]){s[x]=1;n++;c+='[data-favorite-slug="'+x+'"]{--saved:1}'}}if(!n)return;c+='[data-favorites-count]{--count:"'+n+'"}';var e=document.createElement("style");e.id="favorites-prepaint";e.textContent=c;document.head.appendChild(e)}catch(e){}})()`;
