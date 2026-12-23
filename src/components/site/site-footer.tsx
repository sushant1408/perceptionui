import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/registry/perception/lib/utils";
import { REPOSITORY_URL } from "@/lib/repository";
import { SiteThemeSwitcher } from "./site-theme-switcher";
import { Wordmark } from "./wordmark";

const footerLink =
  "rounded-sm text-sm text-muted-foreground outline-1 -outline-offset-1 outline-transparent transition-[color,outline-color,box-shadow] duration-150 ease-out hover:text-foreground focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/components", label: "Components" },
      { href: "/text-animations", label: "Text animations" },
      { href: "/charts", label: "Charts" },
      { href: "/backgrounds", label: "Backgrounds" },
      { href: "/orbs", label: "Orbs" },
      { href: "/utilities", label: "Utilities" },
      { href: "/docs", label: "Docs" },
      { href: "/docs/installation", label: "Installation" },
    ],
  },
  {
    title: "Start with",
    links: [
      { href: "/docs/components/dialog", label: "Dialog" },
      { href: "/docs/components/color-picker", label: "Color Picker" },
      { href: "/docs/components/date-picker", label: "Date Picker" },
      { href: "/docs/components/sidebar", label: "Sidebar" },
    ],
  },
  {
    title: "Project",
    links: [
      { href: REPOSITORY_URL, label: "GitHub" },
      { href: `${REPOSITORY_URL}/issues`, label: "Report an issue" },
      { href: `${REPOSITORY_URL}/blob/main/LICENSE`, label: "MIT license" },
    ],
  },
];

/** The site's footer: every section, a few components to start with, and the project, then the name set huge. `children` adds controls under the blurb. */
export function SiteFooter({ children }: { children?: ReactNode }) {
  return (
    <footer className="overflow-hidden border-t border-border">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-6 pt-16 pb-14 sm:grid-cols-3 md:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
        <div className="flex flex-col gap-5 sm:col-span-3 md:col-span-1">
          <Logo />
          <p className="max-w-[34ch] text-sm leading-relaxed text-pretty text-muted-foreground">
            Components for people who notice. Built on Base UI and Tailwind CSS, free and MIT licensed.
          </p>
          {children}
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title} className="flex flex-col gap-4">
            <h2 className="text-sm font-medium">{column.title}</h2>
            <ul className="flex flex-col gap-3">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={footerLink}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <Wordmark />
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-border px-6 py-6 text-sm text-muted-foreground">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>2026 PerceptionUI</span>
          <span aria-hidden="true">·</span>
          <span>MIT licensed</span>
          {/* On phones the credit takes its own line, so no dot is left hanging. */}
          <span aria-hidden="true" className="max-sm:hidden">
            ·
          </span>
          <span className="max-sm:basis-full">
            Built with love by{" "}
            <Link href="https://x.com/sushant1408" className={cn(footerLink, "font-medium text-foreground/80")}>
              @sushant1408
            </Link>
          </span>
        </p>
        <SiteThemeSwitcher variant="switch" />
      </div>
    </footer>
  );
}
