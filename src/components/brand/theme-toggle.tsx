"use client";

import { Moon, Sun } from "lucide-react";
import type { MouseEvent } from "react";
import { revealTheme } from "@/components/site/reveal";

function toggleTheme(event: MouseEvent<HTMLButtonElement>) {
  const current = document.documentElement.dataset.theme;
  // The new theme grows out of the button, as a circle.
  revealTheme(current === "light" ? "dark" : "light", event.currentTarget, event);
}

/**
 * Which icon and label show is decided by CSS from <html data-theme>, so the server render
 * is always right and there is no state to hydrate: in dark mode a sun and "Switch to light
 * theme", in light mode a moon and "Switch to dark theme". display: none also removes the
 * inactive label from the accessibility tree.
 */
export function ThemeToggle({
  className = "size-10 rounded-full [&_svg]:size-5",
}: {
  /** The button's shape and icon size; the default is the 40px circle used on the homepage. */
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`inline-flex touch-manipulation items-center justify-center text-muted-foreground transition-[color,background-color,scale] duration-150 ease-out hover:bg-accent hover:text-foreground active:scale-[0.97] ${className}`}
    >
      <span className="sr-only [[data-theme=light]_&]:hidden">Switch to light theme</span>
      <span className="sr-only hidden [[data-theme=light]_&]:inline">Switch to dark theme</span>
      <Sun aria-hidden strokeWidth={1.75} className="[[data-theme=light]_&]:hidden" />
      <Moon aria-hidden strokeWidth={1.75} className="hidden [[data-theme=light]_&]:block" />
    </button>
  );
}
