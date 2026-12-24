import { Suspense } from "react";
import { COLLECTIONS } from "@/lib/collections";
import { builtStars } from "@/lib/github-stars";
import { GitHubStarsLink, LiveGitHubStars } from "./github-stars";
import { MenuPicture } from "./menu-picture";
import { SiteBar } from "./site-bar";

async function HeaderStars() {
  return <LiveGitHubStars built={await builtStars()} />;
}

/** The site's navigation, and the room it takes at the top of a page: the docs, the repository with its stars, and every collection in the menu. */
export function SiteHeader() {
  return (
    <>
      <SiteBar
        docs="/docs"
        items={COLLECTIONS.map(({ title, href }) => ({ name: title, href, picture: <MenuPicture collection={href} /> }))}
        links={[{ name: "Favorites", href: "/favorites" }]}
        extra={
          // Phones have room for the mark alone.
          <span className="flex max-sm:*:w-10 max-sm:*:justify-center max-sm:*:px-0 max-sm:[&>a>:not(:first-child)]:hidden">
            <Suspense fallback={<GitHubStarsLink stars={null} />}>
              <HeaderStars />
            </Suspense>
          </span>
        }
      />
      <div aria-hidden className="h-20 shrink-0" />
    </>
  );
}
