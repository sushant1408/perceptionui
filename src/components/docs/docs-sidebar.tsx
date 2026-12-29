"use client";

import { SidebarDrawerContent, SidebarDrawerOverlay, useSidebar } from "fumadocs-ui/components/sidebar/base";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { useTreeContext } from "fumadocs-ui/contexts/tree";
import { useDocsLayout } from "fumadocs-ui/layouts/docs";
import { PanelLeft, Search, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { LogoMark } from "@/components/brand/logo";
import { SiteThemeSwitcher } from "@/components/site/site-theme-switcher";
import { cn } from "@/registry/perception/lib/utils";
import { DialogTrigger } from "@/registry/perception/ui/dialog";
import { SHELVES, SOON } from "@/site/shelves";
import { docsShelves } from "./docs-shelves";
import { DocsStack } from "./docs-stack";
import { toggleSlim, useSlim } from "./sidebar-slim";

const button =
  "flex size-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground outline-1 -outline-offset-1 outline-transparent transition-colors duration-150 ease-out hover:bg-accent hover:text-foreground focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20";
const layer = "absolute inset-y-0 start-0 flex flex-col transition-opacity duration-200 ease-out";
const theme = <SiteThemeSwitcher variant="cycle" className="size-10 text-muted-foreground" />;

/** The docs sidebar, in place of Fumadocs' own: the stack, which closes to a strip, and on phones the same stack in a drawer. */
export function DocsSidebar() {
  const { full } = useTreeContext();
  const { menuItems } = useDocsLayout();
  const { open, setOpen } = useSidebar();
  const { dialogHandle } = useSearchContext();
  const shelves = useMemo(() => docsShelves(full, SHELVES, SOON), [full]);
  const links = menuItems.flatMap((item) => ("url" in item && item.url && "text" in item ? [{ name: item.text, url: item.url, icon: item.icon }] : []));
  const slim = useSlim();
  const closer = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  // A press hides the button that was pressed, so the one that undoes it takes the focus.
  const press = () => {
    toggleSlim();
    requestAnimationFrame(() => (slim ? closer : opener).current?.focus({ preventScroll: true }));
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "b" || !(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey || event.defaultPrevented) return;
      // In a text field it's bold, or nothing to do with the sidebar.
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [contenteditable]")) return;
      event.preventDefault();
      toggleSlim();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const search = (
    <DialogTrigger handle={dialogHandle} aria-label="Search" className={button}>
      <Search aria-hidden strokeWidth={1.75} className="size-[18px]" />
    </DialogTrigger>
  );
  const leave = links.map(({ name, url, icon }) => (
    <Link key={url} href={url} title={String(name)} className={cn(button, "[&_svg]:size-[18px]")}>
      <span className="sr-only">{name}</span>
      {icon}
    </Link>
  ));

  return (
    <>
      <div
        data-sidebar-placeholder=""
        className="sticky top-(--fd-docs-row-1) z-20 h-[calc(var(--fd-docs-height)-var(--fd-docs-row-1))] [grid-area:sidebar] max-md:hidden md:layout:[--fd-sidebar-width:var(--docs-sidebar,264px)]"
      >
        <aside className="absolute inset-y-0 end-0 w-(--fd-sidebar-col) overflow-clip border-e bg-background">
          {/* In the same place open or closed, so it stays put while the rest changes around it. */}
          <Link href="/" aria-label="Home" className={cn(button, "absolute start-3 top-3 z-10")}>
            <LogoMark size={24} />
          </Link>
          <div inert={slim} className={cn(layer, "w-[263px] in-data-[docs-sidebar=slim]:opacity-0")}>
            <div className="flex h-16 shrink-0 items-center justify-end px-3">
              {leave}
              {search}
              {theme}
              <button ref={closer} type="button" aria-label="Close the sidebar" aria-expanded onClick={press} className={button}>
                <PanelLeft aria-hidden strokeWidth={1.75} className="size-[18px]" />
              </button>
            </div>
            <DocsStack shelves={shelves} />
          </div>
          <div inert={!slim} className={cn(layer, "w-[63px] items-center gap-1 pt-16 pb-3 not-in-data-[docs-sidebar=slim]:opacity-0")}>
            <button ref={opener} type="button" aria-label="Open the sidebar" aria-expanded={false} onClick={press} className={button}>
              <PanelLeft aria-hidden strokeWidth={1.75} className="size-[18px]" />
            </button>
            {search}
            <div className="mt-auto flex flex-col gap-1">
              {leave}
              {theme}
            </div>
          </div>
        </aside>
      </div>
      <SidebarDrawerOverlay className="fixed inset-0 z-40 bg-black/40 data-[state=closed]:animate-fd-fade-out data-[state=open]:animate-fd-fade-in" />
      <SidebarDrawerContent className="fixed inset-y-0 end-0 z-40 flex w-[85%] max-w-[380px] flex-col bg-background shadow-lg data-[state=closed]:animate-fd-sidebar-out data-[state=open]:animate-fd-sidebar-in">
        <div className="flex items-center justify-end p-2">
          {links.map(({ name, url }) => (
            <Link key={url} href={url} className={cn(button, "me-auto h-11 w-auto px-4 text-sm")}>
              {name}
            </Link>
          ))}
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className={cn(button, "size-11")}>
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <DocsStack shelves={shelves} looks={false} showing={open} />
      </SidebarDrawerContent>
    </>
  );
}
