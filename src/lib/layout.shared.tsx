import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { Logo } from "@/components/brand/logo";
import { SiteThemeSwitcher } from "@/components/site/site-theme-switcher";

/**
 * Docs chrome shared by every docs layout: the brand logo, and the site's Theme Switcher (cycle)
 * in place of Fumadocs' switch, so there is one theme system. Nav children render beside the
 * sidebar's collapse button on desktop and in the mobile header's flex-1 slot, so the wrapper
 * right-aligns the button there, next to search.
 */
export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <Logo />,
      url: "/",
      children: (
        <div className="flex justify-end">
          <SiteThemeSwitcher variant="cycle" />
        </div>
      ),
    },
    themeSwitch: { enabled: false },
  };
}
