"use client";

import { useState } from "react";
import { ThemeSwitcher } from "@/registry/perception/ui/theme-switcher";

export default function ThemeSwitcherCycle() {
  const [theme, setTheme] = useState("system");
  return <ThemeSwitcher variant="cycle" value={theme} onValueChange={setTheme} />;
}
