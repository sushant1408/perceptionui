"use client";

import { applyTheme } from "@/brand/theme";

function toggleTheme() {
  const current = document.documentElement.dataset.theme;
  applyTheme(current === "light" ? "dark" : "light");
}

/**
 * Which icon and label show is decided by CSS from <html data-theme>, so the server render
 * is always right and there is no state to hydrate: in dark mode a sun and "Switch to light
 * theme", in light mode a moon and "Switch to dark theme". display: none also removes the
 * inactive label from the accessibility tree.
 */
export function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="inline-flex size-10 touch-manipulation items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,scale] duration-150 ease-out hover:bg-accent hover:text-foreground active:scale-[0.97]"
    >
      <span className="sr-only [[data-theme=light]_&]:hidden">Switch to light theme</span>
      <span className="sr-only hidden [[data-theme=light]_&]:inline">Switch to dark theme</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 [[data-theme=light]_&]:hidden"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="hidden size-5 [[data-theme=light]_&]:block"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinejoin="round"
      >
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
      </svg>
    </button>
  );
}
