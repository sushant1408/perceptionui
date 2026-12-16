"use client";

import { useRef } from "react";
import type { ThemeChoice } from "@/brand/theme";
import { ThemeSwitcher } from "@/registry/perception/ui/theme-switcher";
import { revealChoice, useTheme, useThemeChoice } from "./reveal";

/**
 * The site's Theme Switcher: System, Light and Dark, saved like the rest of the site's theme, with the
 * change growing out of what was clicked (or the control's center, from the keyboard).
 */
export function SiteThemeSwitcher({ variant, className }: { variant: "switch" | "menu" | "cycle"; className?: string }) {
  const host = useRef<HTMLSpanElement>(null);
  const choice = useThemeChoice();
  const theme = useTheme();
  return (
    <span ref={host} className="contents">
      <ThemeSwitcher
        variant={variant}
        value={choice}
        resolvedTheme={choice ? theme : undefined}
        className={className}
        onValueChange={(next, event) => {
          const target = event?.target instanceof Element ? event.target.closest<HTMLElement>("[data-theme-option]") : null;
          const origin =
            target ?? host.current?.querySelector<HTMLElement>("[data-slot=theme-switcher-trigger], [data-slot=theme-switcher]");
          const pointer = event instanceof MouseEvent && event.detail > 0 ? event : null;
          if (origin) revealChoice(next as ThemeChoice, origin, pointer);
        }}
      />
    </span>
  );
}
