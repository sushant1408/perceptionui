"use client";

import { useState } from "react";
import { ThemeSwitcher } from "@/registry/perception/ui/theme-switcher";

export default function ThemeSwitcherDemo() {
  const [theme, setTheme] = useState("system");
  return <ThemeSwitcher value={theme} onValueChange={setTheme} />;
}
