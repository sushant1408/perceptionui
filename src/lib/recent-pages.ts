import { useSyncExternalStore } from "react";

/** The docs pages a visitor opened last, newest first, kept in this browser only. */
export const RECENT_STORAGE_KEY = "recent-pages";
const LIMIT = 5;

// When storage refuses a write, the list lives here for the rest of the page's life.
let unsaved: string | null = null;
let lastRaw: string | null | undefined;
let lastList: string[] = [];
const listeners = new Set<() => void>();

function parse(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((item): item is string => typeof item === "string" && item.startsWith("/docs")))].slice(0, LIMIT);
  } catch {
    return [];
  }
}

function readRaw(): string | null {
  if (unsaved !== null) return unsaved;
  try {
    return localStorage.getItem(RECENT_STORAGE_KEY);
  } catch {
    return null;
  }
}

// The same array until the stored value changes, as useSyncExternalStore needs.
function snapshot(): string[] {
  const raw = readRaw();
  if (raw !== lastRaw) {
    lastRaw = raw;
    lastList = parse(raw);
  }
  return lastList;
}

function onStorage(event: StorageEvent) {
  if (event.key !== null && event.key !== RECENT_STORAGE_KEY) return;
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

/** Puts the page first, once, and keeps the newest five. */
export function recordVisit(url: string) {
  const raw = JSON.stringify([url, ...snapshot().filter((item) => item !== url)].slice(0, LIMIT));
  try {
    localStorage.setItem(RECENT_STORAGE_KEY, raw);
    unsaved = null;
  } catch {
    unsaved = raw;
  }
  for (const listener of listeners) listener();
}

/** The recent pages, newest first. Null on the server and until the page hydrates. */
export function useRecentPages(): string[] | null {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}
