import { Suspense, type ComponentProps } from "react";
import { GitHubStarsLink, LiveGitHubStars } from "@/components/site/github-stars";
import { MenuPicture } from "@/components/site/menu-picture";
import type { SiteBar } from "@/components/site/site-bar";
import { COLLECTIONS } from "@/lib/collections";
import { builtStars } from "@/lib/github-stars";

/*
 * What makes this site itself lives in src/site. Everything outside it is written to be shared with a
 * site built on this one, so a difference between the two belongs here rather than in a component.
 */

async function HeaderStars() {
  return <LiveGitHubStars built={await builtStars()} />;
}

/** What the header and its menu hold: the docs, the repository with its stars, and every collection. */
export const menu: ComponentProps<typeof SiteBar> = {
  docs: "/docs",
  items: COLLECTIONS.map(({ title, href }) => ({ name: title, href, picture: <MenuPicture collection={href} /> })),
  links: [{ name: "Favorites", href: "/favorites" }],
  extra: (
    // Phones have room for the mark alone.
    <span className="flex max-sm:*:w-10 max-sm:*:justify-center max-sm:*:px-0 max-sm:[&>a>:not(:first-child)]:hidden">
      <Suspense fallback={<GitHubStarsLink stars={null} />}>
        <HeaderStars />
      </Suspense>
    </span>
  ),
};
