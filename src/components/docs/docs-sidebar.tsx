"use client";

import { SidebarDrawerContent, SidebarDrawerOverlay, useSidebar } from "fumadocs-ui/components/sidebar/base";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { useTreeContext } from "fumadocs-ui/contexts/tree";
import { useDocsLayout } from "fumadocs-ui/layouts/docs";
import { Search, X } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { LogoMark } from "@/components/brand/logo";
import { SiteThemeSwitcher } from "@/components/site/site-theme-switcher";
import { cn } from "@/registry/perception/lib/utils";
import { DialogTrigger } from "@/registry/perception/ui/dialog";
import { DocsDrawer } from "./docs-drawer";
import { DocsRuler } from "./docs-ruler";
import { docsSections } from "./sidebar-sections";

const button =
  "flex size-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground outline-1 -outline-offset-1 outline-transparent transition-colors duration-150 ease-out hover:bg-accent hover:text-foreground focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20";

/** The docs sidebar, in place of Fumadocs' own: the ruler, and on phones a drawer with the pages by name. */
export function DocsSidebar() {
  const { full } = useTreeContext();
  const { menuItems } = useDocsLayout();
  const { open, setOpen } = useSidebar();
  const { dialogHandle } = useSearchContext();
  const sections = useMemo(() => docsSections(full), [full]);
  const links = menuItems.flatMap((item) => ("url" in item && item.url && "text" in item ? [{ name: item.text, url: item.url, icon: item.icon }] : []));

  return (
    <>
      <div
        data-sidebar-placeholder=""
        className="sticky top-(--fd-docs-row-1) z-20 h-[calc(var(--fd-docs-height)-var(--fd-docs-row-1))] [grid-area:sidebar] max-md:hidden md:layout:[--fd-sidebar-width:64px]"
      >
        <aside className="absolute inset-y-0 end-0 flex w-(--fd-sidebar-width) flex-col items-center border-e bg-background py-3 text-sm">
          <Link href="/" aria-label="Home" className={button}>
            <LogoMark size={24} />
          </Link>
          <DialogTrigger handle={dialogHandle} aria-label="Search" className={button}>
            <Search aria-hidden strokeWidth={1.75} className="size-[18px]" />
          </DialogTrigger>
          <DocsRuler sections={sections} />
          {links.map(({ name, url, icon }) => (
            <Link key={url} href={url} title={String(name)} className={cn(button, "[&_svg]:size-[18px]")}>
              <span className="sr-only">{name}</span>
              {icon}
            </Link>
          ))}
          <SiteThemeSwitcher variant="cycle" className="size-10 text-muted-foreground" />
        </aside>
      </div>
      <SidebarDrawerOverlay className="fixed inset-0 z-40 bg-black/40 data-[state=closed]:animate-fd-fade-out data-[state=open]:animate-fd-fade-in" />
      <SidebarDrawerContent className="fixed inset-y-0 end-0 z-40 flex w-[85%] max-w-[380px] flex-col bg-card text-[0.9375rem] shadow-lg data-[state=closed]:animate-fd-sidebar-out data-[state=open]:animate-fd-sidebar-in">
        <div className="flex items-center justify-end p-2">
          {links.map(({ name, url }) => (
            <Link key={url} href={url} className="me-auto flex h-11 items-center rounded-lg px-4 text-sm text-muted-foreground hover:text-foreground">
              {name}
            </Link>
          ))}
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className={cn(button, "size-11")}>
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <DocsDrawer sections={sections} open={open} />
      </SidebarDrawerContent>
    </>
  );
}
