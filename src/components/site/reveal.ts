"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { applyChoice, prefersDark, readChoice, resolveTheme, THEME_CHANGE_EVENT, THEME_STORAGE_KEY, type Theme, type ThemeChoice } from "@/brand/theme";

const DURATION = 800;
const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

type PointerLike = { clientX: number; clientY: number; detail: number };

/**
 * Runs `apply` behind a circle that grows from where the visitor clicked, or from `origin`'s center when
 * they used the keyboard. Without view transitions, or with reduced motion, `apply` just runs.
 */
export function revealChange(origin: HTMLElement, event: PointerLike | null, apply: () => void) {
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduce) {
    apply();
    return;
  }
  const box = origin.getBoundingClientRect();
  const fromPointer = event !== null && event.detail > 0;
  const x = fromPointer ? event.clientX : box.left + box.width / 2;
  const y = fromPointer ? event.clientY : box.top + box.height / 2;
  const end = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  // globals.css turns off the default cross-fade while this is set, so only the circle shows.
  root.setAttribute("data-reveal", "");
  const transition = document.startViewTransition(() => flushSync(apply));
  transition.ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: DURATION, easing: EASE, pseudoElement: "::view-transition-new(root)" },
      ),
    )
    .catch(() => {});
  transition.finished.finally(() => root.removeAttribute("data-reveal"));
}

const readTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

/** Calls back whenever the page switches theme. */
export function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/** The theme on the page, kept current whichever control changes it. The server assumes dark, the default. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribeTheme, readTheme, () => "dark");
}

function subscribeChoice(onChange: () => void) {
  const onStorage = (event: StorageEvent) => event.key === THEME_STORAGE_KEY && onChange();
  addEventListener("storage", onStorage);
  addEventListener(THEME_CHANGE_EVENT, onChange);
  return () => {
    removeEventListener("storage", onStorage);
    removeEventListener(THEME_CHANGE_EVENT, onChange);
  };
}

/** The visitor's choice, System included. `undefined` on the server and during hydration. */
export function useThemeChoice(): ThemeChoice | undefined {
  return useSyncExternalStore(subscribeChoice, readChoice, () => undefined);
}

/** Saves a choice; when the page's look changes, the new one grows behind the reveal circle. */
export function revealChoice(next: ThemeChoice, origin: HTMLElement, event: PointerLike | null) {
  if (next === readChoice()) return;
  if (resolveTheme(next, prefersDark()) === readTheme()) return applyChoice(next);
  revealChange(origin, event, () => applyChoice(next));
}
