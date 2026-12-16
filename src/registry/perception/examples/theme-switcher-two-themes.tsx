"use client";

import { useState } from "react";
import { ThemeSwitcher } from "@/registry/perception/ui/theme-switcher";

export default function ThemeSwitcherTwoThemes() {
  const [theme, setTheme] = useState("dark");
  return <ThemeSwitcher themes={["light", "dark"]} value={theme} onValueChange={setTheme} />;
}
