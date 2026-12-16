"use client";

import { useState } from "react";
import { ThemeSwitcher, type ThemeSwitcherOwnProps } from "@/registry/perception/ui/theme-switcher";
import { unless } from "./code";
import type { ControlsDef } from "./types";

function Preview({ variant, size }: Pick<ThemeSwitcherOwnProps, "variant" | "size">) {
  const [theme, setTheme] = useState("system");
  return <ThemeSwitcher variant={variant} size={size} value={theme} onValueChange={setTheme} />;
}

/** The Theme Switcher demo with the panel's values applied. At defaults it renders exactly `theme-switcher-demo.tsx`. */
export const themeSwitcherControls: ControlsDef = {
  controls: [
    {
      kind: "select",
      prop: "variant",
      label: "Variant",
      options: ["switch", "menu", "cycle"],
      default: "switch",
      code: [{ tag: "ThemeSwitcher", value: unless("switch") }],
    },
    { kind: "select", prop: "size", label: "Size", options: ["default", "sm"], default: "default", code: [{ tag: "ThemeSwitcher", value: unless("default") }] },
  ],
  render: (values) => (
    <Preview
      key={`${values.variant}-${values.size}`}
      variant={values.variant as ThemeSwitcherOwnProps["variant"]}
      size={values.size as ThemeSwitcherOwnProps["size"]}
    />
  ),
};
