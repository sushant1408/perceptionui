import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/brand/logo";
import { SiteThemeSwitcher } from "@/components/site/site-theme-switcher";
import { cn } from "@/registry/perception/lib/utils";
import { builtStars } from "@/lib/github-stars";
import { GitHubStarsLink, LiveGitHubStars } from "./github-stars";
import { SearchButton } from "./search-button";

const linkLook =
  "inline-flex h-10 items-center rounded-md px-3 text-sm font-medium text-muted-foreground outline-1 -outline-offset-1 outline-transparent transition-[color,outline-color,box-shadow] duration-150 ease-out hover:text-foreground focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20";

async function HeaderStars() {
  return <LiveGitHubStars built={await builtStars()} />;
}

/** The site's top bar, kept in view as the page scrolls: logo, the docs link, the GitHub link with its stars, and the theme toggle. */
export function SiteHeader() {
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
        {/* On phones the footer carries the links, so the bar keeps to one line. */}
        <SearchButton />
        <nav aria-label="Main" className="flex items-center gap-1 max-sm:hidden">
          <Link href="/docs" className={linkLook}>
            Docs
          </Link>
        </nav>
        <Suspense fallback={<GitHubStarsLink stars={null} />}>
          <HeaderStars />
        </Suspense>
        <SiteThemeSwitcher variant="menu" />
      </div>
      </div>
    </header>
  );
}
