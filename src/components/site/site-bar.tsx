"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/registry/perception/lib/utils";
import { goToSpot, isSpot, useThemeUnderBar } from "@/site/spots";
import { SearchButton } from "./search-button";
import { SiteThemeSwitcher } from "./site-theme-switcher";

/** A line of the menu in huge type. `picture` fills the menu's right side while the line is pointed at. */
export type MenuItem = { name: string; href: string; note?: string; picture: ReactNode };
export type MenuLink = { name: string; href: string; external?: boolean };

const ring = "outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20";
const corner = "pointer-events-auto flex h-12 items-center rounded-full transition-[background-color,box-shadow] duration-200 ease-out";
const lifted = "bg-background/90 shadow-[0_0_0_1px_var(--border)] backdrop-blur-md";
const toggle =
  "flex h-10 touch-manipulation items-center gap-2.5 rounded-full px-4 text-sm font-medium transition-[background-color] duration-150 ease-out max-sm:w-10 max-sm:justify-center max-sm:px-0";
const swap = "transition-[opacity,filter,translate] duration-300 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none";
const bar = "h-0.5 w-full rounded-full bg-current transition-[translate,rotate] duration-300 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none";
/** The narrowest phones keep the mark and drop the word, to leave room for Docs. */
const narrow = "max-[359px]:[&_[data-logo]>span:first-of-type]:sr-only";

/**
 * What Menu and Close both show. Close sits exactly over Menu, and starts and ends as the two bars and
 * the word "Menu", so the pair reads as one button that turns into the cross and back.
 */
function Face({ close = false }: { close?: boolean }) {
  return (
    <>
      <span aria-hidden className="grid text-end *:[grid-area:1/1] max-sm:hidden">
        <span
          className={cn(
            swap,
            close &&
              "-translate-y-1.5 opacity-0 blur-[2px] group-data-starting-style/menu:translate-y-0 group-data-starting-style/menu:opacity-100 group-data-starting-style/menu:blur-none group-data-ending-style/menu:translate-y-0 group-data-ending-style/menu:opacity-100 group-data-ending-style/menu:blur-none",
          )}
        >
          Menu
        </span>
        <span
          className={cn(
            swap,
            close
              ? "group-data-starting-style/menu:translate-y-1.5 group-data-starting-style/menu:opacity-0 group-data-starting-style/menu:blur-[2px] group-data-ending-style/menu:translate-y-1.5 group-data-ending-style/menu:opacity-0 group-data-ending-style/menu:blur-[2px]"
              : "opacity-0",
          )}
        >
          Close
        </span>
      </span>
      <span aria-hidden className="flex w-5 flex-col gap-[5px]">
        {["translate-y-[3.5px] rotate-45", "-translate-y-[3.5px] -rotate-45"].map((crossed) => (
          <span
            key={crossed}
            className={cn(
              bar,
              close && crossed,
              close &&
                "group-data-starting-style/menu:translate-y-0 group-data-starting-style/menu:rotate-0 group-data-ending-style/menu:translate-y-0 group-data-ending-style/menu:rotate-0",
            )}
          />
        ))}
      </span>
    </>
  );
}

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

/**
 * The site's navigation, kept in view as the page scrolls: the logo in one corner, search, the docs and
 * Menu in the other, and nothing between them. Menu opens the whole library in huge type.
 */
export function SiteBar({ docs, items, links, extra }: { docs: string; items: MenuItem[]; links: MenuLink[]; extra?: ReactNode }) {
  const scrolled = useScrolled();
  const under = useThemeUnderBar();
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(0);
  const closer = useRef<HTMLButtonElement>(null);
  const spot = useRef("");
  // Next keeps a page's state for when the visitor comes back to it, so a link that leaves closes the menu first.
  const leave = () => setOpen(false);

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
      <div className={cn(corner, "px-1", scrolled && lifted)}>
        <SearchButton />
        <nav aria-label="Main">
          <Link
            href={docs}
            className={cn("flex h-10 items-center rounded-full px-4 text-sm font-medium text-muted-foreground transition-colors duration-150 ease-out hover:bg-accent hover:text-foreground max-sm:px-2.5", ring)}
          >
            Docs
          </Link>
        </nav>
        {extra}
        <Dialog.Root
          open={open}
          onOpenChange={setOpen}
          // The page can't scroll while the menu holds it, so a place on it waits until the menu is gone.
          onOpenChangeComplete={(isOpen) => {
            if (!isOpen && spot.current) goToSpot(spot.current);
            spot.current = "";
          }}
        >
          <Dialog.Trigger aria-label="Menu" className={cn(toggle, "hover:bg-accent", ring)}>
            <Face />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Popup
              data-slot="site-menu"
              initialFocus={closer}
              className={cn(
                "group/menu fixed inset-0 z-50 flex flex-col overflow-hidden bg-background text-foreground outline-none",
                "[clip-path:inset(0_0_0_0)] transition-[clip-path] duration-[420ms] ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:duration-300",
                "data-starting-style:[clip-path:inset(0_0_100%_0)] data-ending-style:[clip-path:inset(0_0_100%_0)]",
                "motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:data-starting-style:[clip-path:none] motion-reduce:data-starting-style:opacity-0 motion-reduce:data-ending-style:[clip-path:none] motion-reduce:data-ending-style:opacity-0",
              )}
            >
              <Dialog.Title className="sr-only">Menu</Dialog.Title>
              <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-[48%] overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_35%)] max-lg:hidden">
                {items.map(({ name, picture }, i) => (
                  <div key={name} className={cn("absolute inset-0 transition-opacity duration-150 ease-out", i !== shown && "opacity-0")}>
                    {picture}
                  </div>
                ))}
              </div>
              <div className="relative flex shrink-0 justify-between px-4 pt-4 sm:px-6">
                <Link href="/" onClick={leave} className={cn("flex h-12 items-center rounded-full px-4", narrow, ring)}>
                  <Logo />
                </Link>
                <Dialog.Close ref={closer} aria-label="Close" className={cn(
                    toggle,
                    // Always on a surface, since the pictures run behind it. It comes in with the cross, over a Menu that has none.
                    "me-1 mt-1 bg-accent hover:bg-[color-mix(in_oklab,var(--foreground)_10%,var(--accent))] group-data-starting-style/menu:bg-transparent group-data-ending-style/menu:bg-transparent",
                    ring,
                  )}>
                  <Face close />
                </Dialog.Close>
              </div>
              <nav aria-label="Collections" className="relative flex min-h-0 flex-1 flex-col overflow-y-auto px-8 py-6 sm:px-10">
                <ul className="my-auto">
                  {items.map(({ name, href, note }, i) => (
                    <li
                      key={name}
                      onPointerEnter={() => setShown(i)}
                      onFocus={() => setShown(i)}
                      style={{ transitionDelay: `${80 + i * 35}ms` }}
                      className="transition-[opacity,translate] duration-[420ms] ease-[cubic-bezier(0.32,0.72,0,1)] group-data-starting-style/menu:translate-y-8 group-data-starting-style/menu:opacity-0 motion-reduce:translate-y-0! motion-reduce:transition-opacity motion-reduce:duration-150"
                    >
                      <Link
                        href={href}
                        onClick={(event) => {
                          leave();
                          if (isSpot(href) && !event.metaKey && !event.ctrlKey) {
                            event.preventDefault();
                            spot.current = href;
                          }
                        }}
                        className={cn(
                          "flex w-max max-w-full items-start gap-3 rounded-lg py-1 text-[clamp(2.1rem,min(6.4vw,11.5vh),7rem)] leading-[1.02] font-semibold tracking-[-0.035em] transition-colors duration-150 ease-out sm:text-[clamp(2.4rem,min(6.4vw,11.5vh),7rem)]",
                          ring,
                          // Solid rather than see-through, or letters that touch would show the overlap.
                          i !== shown && "lg:text-[color-mix(in_oklab,var(--foreground)_32%,var(--background))]",
                        )}
                      >
                        <span className="whitespace-nowrap">{name}</span>
                        {note && <span className="mt-[0.3em] text-sm font-medium tracking-normal text-brand">{note}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="relative flex shrink-0 flex-wrap items-center gap-x-1 px-5 pb-8 sm:px-7 sm:pb-10">
                <span className="ms-3 me-2">
                  <SiteThemeSwitcher variant="switch" />
                </span>
                {links.map(({ name, href, external }) => (
                  <Link
                    key={name}
                    href={href}
                    onClick={leave}
                    className={cn("inline-flex h-11 items-center gap-1 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground", ring)}
                  >
                    {name}
                    {external && <ArrowUpRight aria-hidden className="size-3.5" />}
                  </Link>
                ))}
              </div>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  );
}
