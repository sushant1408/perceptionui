import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/brand/theme-toggle";

/**
 * Docs chrome shared by every docs layout: the brand logo, and the site's own theme toggle
 * in place of Fumadocs' switch, so there is one theme system. Nav children render beside the
 * sidebar's collapse button on desktop and in the mobile header's flex-1 slot, so the wrapper
 * right-aligns the toggle there, next to search. The toggle matches Fumadocs' icon-sm ghost
 * buttons beside it, in size (p-2 in the mobile header) and in focus ring.
 */
export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <Logo />,
      url: "/",
      children: (
        <div className="flex justify-end">
          <ThemeToggle className="rounded-md p-1.5 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-fd-ring max-md:p-2 [&_svg]:size-4.5" />
        </div>
      ),
    },
    themeSwitch: { enabled: false },
  };
}
