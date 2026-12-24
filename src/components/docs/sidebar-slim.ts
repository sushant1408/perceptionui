"use client";

import { useSyncExternalStore } from "react";
import { SIDEBAR_STORAGE_KEY } from "./sidebar-script";

/*
 * Whether the docs sidebar is closed to a strip. It lives on <html>, where the script in <head> can
 * put it before the first paint and the styles can read it without waiting for React.
 */

const listeners = new Set<() => void>();
const isSlim = () => document.documentElement.dataset.docsSidebar === "slim";

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const useSlim = () => useSyncExternalStore(subscribe, isSlim, () => false);

export function toggleSlim() {
  const slim = !isSlim();
  if (slim) document.documentElement.dataset.docsSidebar = "slim";
  else delete document.documentElement.dataset.docsSidebar;
  try {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, slim ? "slim" : "open");
  } catch {
    // Storage can be blocked. The choice then lasts for this visit.
  }
  for (const listener of listeners) listener();
}
