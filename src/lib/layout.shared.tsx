import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/brand/theme-toggle";

/** Docs chrome shared by every docs layout: the brand logo, and the site's own theme toggle. */
export function baseOptions(): BaseLayoutProps {
  return {
    nav: { title: <Logo />, url: "/" },
    // The site's toggle replaces Fumadocs' switch so there is one theme system.
    themeSwitch: { enabled: false },
    links: [{ type: "custom", secondary: true, children: <ThemeToggle /> }],
  };
}
