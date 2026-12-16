"use client";

import { useState } from "react";
import { ThemeSwitcher } from "@/registry/perception/ui/theme-switcher";

export default function ThemeSwitcherSizes() {
  const [theme, setTheme] = useState("system");
  return (
    <div className="flex flex-wrap items-center gap-4">
      <ThemeSwitcher size="sm" value={theme} onValueChange={setTheme} />
      <ThemeSwitcher value={theme} onValueChange={setTheme} />
      <ThemeSwitcher variant="cycle" size="sm" value={theme} onValueChange={setTheme} />
      <ThemeSwitcher variant="cycle" value={theme} onValueChange={setTheme} />
    </div>
  );
}
