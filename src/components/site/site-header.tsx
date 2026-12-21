import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/brand/logo";
import { SiteThemeSwitcher } from "@/components/site/site-theme-switcher";
import { cn } from "@/registry/perception/lib/utils";
import { GitHubStars, GitHubStarsLink } from "./github-stars";

export const SITE_LINKS = [
  { href: "/components", label: "Components" },
  { href: "/text-animations", label: "Text animations" },
  { href: "/utilities", label: "Utilities" },
  { href: "/docs", label: "Docs" },
] as const;

const linkLook =
  "inline-flex h-10 items-center rounded-md px-3 text-sm font-medium text-muted-foreground outline-1 -outline-offset-1 outline-transparent transition-[color,outline-color,box-shadow] duration-150 ease-out hover:text-foreground focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20 aria-[current=page]:text-foreground";

/** The site's top bar, kept in view as the page scrolls: logo, the main sections, the GitHub link with its stars, and the theme toggle. */
export function SiteHeader({ current }: { current?: (typeof SITE_LINKS)[number]["href"] }) {
  return (
    <header
      data-slot="site-header"
      className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-md backdrop-saturate-150"
    >
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-3">
      <Link href="/" className={cn(linkLook, "-ms-3 px-3 text-foreground")}>
        <Logo />
      </Link>
      <div className="flex items-center gap-1">
        {/* On phones the sections move to the footer, so the bar keeps to one line. */}
        <nav aria-label="Main" className="flex items-center gap-1 max-sm:hidden">
          {SITE_LINKS.map((link) => (
            <Link key={link.href} href={link.href} aria-current={link.href === current ? "page" : undefined} className={linkLook}>
              {link.label}
            </Link>
          ))}
        </nav>
        {/* The count is cached for an hour; until it's read, the plain link holds its place. */}
        <Suspense fallback={<GitHubStarsLink stars={null} />}>
          <GitHubStars />
        </Suspense>
        <SiteThemeSwitcher variant="menu" />
      </div>
      </div>
    </header>
  );
}
