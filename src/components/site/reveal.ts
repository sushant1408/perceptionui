"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { applyTheme, type Theme } from "@/brand/theme";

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

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/** The theme on the page, kept current whichever control changes it. The server assumes dark, the default. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, readTheme, () => "dark");
}

/** Switches theme behind the reveal circle and remembers it. */
export function revealTheme(next: Theme, origin: HTMLElement, event: PointerLike | null) {
  if (next === readTheme()) return;
  revealChange(origin, event, () => applyTheme(next));
}
