"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/registry/perception/lib/utils";
import { useThemeUnderBar } from "@/site/spots";
import { SearchButton } from "./search-button";

const ring = "outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20";
const corner = "pointer-events-auto flex h-12 items-center rounded-full transition-[background-color,box-shadow] duration-200 ease-out";
const lifted = "bg-background/90 shadow-[0_0_0_1px_var(--border)] backdrop-blur-md";
/** The narrowest phones keep the mark and drop the word, to leave room for the other corner. */
const narrow = "max-[359px]:[&_[data-logo]>span:first-of-type]:sr-only";

/** Whether the page has moved from its top, so the corners need a surface of their own. */
function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const look = () => setScrolled(scrollY > 24);
    look();
    addEventListener("scroll", look, { passive: true });
    return () => removeEventListener("scroll", look);
  }, []);
  return scrolled;
}

/** The site's navigation, kept in view as the page scrolls: the logo in one corner, search and the docs in the other, and nothing between them. */
export function SiteBar({ docs, extra }: { docs: string; extra?: ReactNode }) {
  const scrolled = useScrolled();
  const under = useThemeUnderBar();

  return (
    <header
      data-slot="site-header"
      data-theme={under}
      className={cn(
        "pointer-events-none fixed inset-x-0 top-4 z-40 flex justify-between px-4 text-foreground sm:px-6",
        // The logo's colors are worked out at the root, so another theme under the bar has to ask for them again.
        under && "[--color-logo-back:var(--logo-back)] [--color-logo-front:var(--logo-front)]",
        under === "dark" && "dark",
      )}
    >
      <Link href="/" className={cn(corner, "px-4", narrow, ring, scrolled && lifted)}>
        <Logo />
      </Link>
      <div className={cn(corner, "gap-1 px-1", scrolled && lifted)}>
        <SearchButton />
        {extra}
        <nav aria-label="Main">
          <Link
            href={docs}
            className={cn(
              "flex h-10 touch-manipulation items-center rounded-full bg-accent px-5 text-sm font-medium transition-[background-color,scale] duration-150 ease-out hover:bg-[color-mix(in_oklab,var(--foreground)_10%,var(--accent))] active:scale-[0.97]",
              ring,
            )}
          >
            Docs
          </Link>
        </nav>
      </div>
    </header>
  );
}
