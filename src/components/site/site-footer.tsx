import Link from "next/link";
import { REPOSITORY_URL } from "./github-stars";
import { SITE_LINKS } from "./site-header";

const footerLink =
  "rounded-sm text-sm text-muted-foreground outline-1 -outline-offset-1 outline-transparent transition-[color,outline-color,box-shadow] duration-150 ease-out hover:text-foreground focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20";

/** The site's footer: every section again (the only place they show on phones), GitHub and the license. */
export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">Built on Base UI and Tailwind CSS. MIT licensed.</p>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {SITE_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={footerLink}>
              {link.label}
            </Link>
          ))}
          <a href={REPOSITORY_URL} className={footerLink}>
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
