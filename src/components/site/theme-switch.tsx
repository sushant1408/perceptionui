"use client";

import { Moon, Sun } from "lucide-react";
import type { Theme } from "@/brand/theme";
import { ToggleGroup, ToggleGroupItem } from "@/registry/perception/ui/toggle-group";
import { revealTheme, useTheme } from "./reveal";

/** Light and Dark side by side; the change grows out of the option picked. */
export function ThemeSwitch() {
  const theme = useTheme();
  return (
    <ToggleGroup
      aria-label="Theme"
      variant="outline"
      value={[theme]}
      onValueChange={(value, details) => {
        const next = value[0] as Theme | undefined;
        const el = next && document.querySelector<HTMLElement>(`[data-theme-option="${next}"]`);
        const event = details.event as MouseEvent | undefined;
        if (next && el) revealTheme(next, el, event && "clientX" in event ? event : null);
      }}
    >
      <ToggleGroupItem value="light" data-theme-option="light">
        <Sun aria-hidden />
        Light
      </ToggleGroupItem>
      <ToggleGroupItem value="dark" data-theme-option="dark">
        <Moon aria-hidden />
        Dark
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
