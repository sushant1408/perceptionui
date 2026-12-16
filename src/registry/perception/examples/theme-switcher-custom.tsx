"use client";

import { useState } from "react";
import { ThemeSwitcher } from "@/registry/perception/ui/theme-switcher";

export default function ThemeSwitcherCustom() {
  const [theme, setTheme] = useState("ocean");
  return <ThemeSwitcher themes={["light", "dark", "ocean"]} value={theme} onValueChange={setTheme} />;
}
