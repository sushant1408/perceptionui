import { Suspense, type ComponentProps } from "react";
import { GitHubStarsLink, LiveGitHubStars } from "@/components/site/github-stars";
import type { SiteBar } from "@/components/site/site-bar";
import { builtStars } from "@/lib/github-stars";

/*
 * What makes this site itself lives in src/site. Everything outside it is written to be shared with a
 * site built on this one, so a difference between the two belongs here rather than in a component.
 */

async function HeaderStars() {
  return <LiveGitHubStars built={await builtStars()} />;
}

/** What the header holds: the docs, and the repository with its stars. */
export const header: ComponentProps<typeof SiteBar> = {
  docs: "/docs",
  extra: (
    // Phones have room for the mark alone.
    <span className="flex max-sm:*:w-10 max-sm:*:justify-center max-sm:*:px-0 max-sm:[&>a>:not(:first-child)]:hidden">
      <Suspense fallback={<GitHubStarsLink stars={null} />}>
        <HeaderStars />
      </Suspense>
    </span>
  ),
};

/** Where the 404 page sends a visitor, main button first. It always offers the home page after these. */
export const waysBack = [
  { label: "Browse components", href: "/components" },
  { label: "Read the docs", href: "/docs" },
];
