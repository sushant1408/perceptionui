"use client";

import { useState } from "react";
import { ThemeSwitcher } from "@/registry/perception/ui/theme-switcher";

export default function ThemeSwitcherMenu() {
  const [theme, setTheme] = useState("system");
  return <ThemeSwitcher variant="menu" value={theme} resolvedTheme={theme === "system" ? undefined : (theme as "light" | "dark")} onValueChange={setTheme} />;
}
