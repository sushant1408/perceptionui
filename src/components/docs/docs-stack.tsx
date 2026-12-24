"use client";

import { ChevronRight } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { type FocusEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { cn } from "@/registry/perception/lib/utils";
import { DocsLink } from "./docs-link";
import type { DocsPage, DocsShelf } from "./docs-shelves";

// The drawings are a big file that most visits never point at.
const PageLook = dynamic(() => import("./page-look").then((file) => file.PageLook), { ssr: false });

const ring = "outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20";
const ease = "ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
const rows = "flex flex-col gap-0.5";
const id = (shelf: string, group: string) => `${shelf}/${group}`;
/** Half the height of a look and a margin, so one beside the first or last row stays on screen. */
const LOOK_ROOM = 116;

/** Where a page is on the shelves. */
function find(shelves: DocsShelf[], url: string) {
  for (const shelf of shelves) for (const group of shelf.groups) if (group.parts.some((part) => part.pages.some((page) => page.url === url))) return { shelf: shelf.name, group: group.name };
}

/**
 * Every docs page by name, on shelves that are all in view. One shelf is open and takes whatever height
 * is left, so ten pages fill the sidebar and three hundred don't lengthen it. Its groups fold one by
 * one. Pointing at a component shows what it looks like, unless `looks` is off.
 *
 * `showing` is false while the stack is mounted out of sight, as it is in the closed drawer on phones.
 */
export function DocsStack({ shelves, looks = true, showing = true }: { shelves: DocsShelf[]; looks?: boolean; showing?: boolean }) {
  const pathname = usePathname();
  const here = find(shelves, pathname);
  const [shelf, setShelf] = useState(here?.shelf ?? shelves[0].name);
  const [folded, setFolded] = useState<string[]>([]);
  // The last look stays while it fades, so it leaves with its picture still on it.
  const [look, setLook] = useState<{ slug: string; y: number; on: boolean } | null>(null);
  const timer = useRef(0);
  const root = useRef<HTMLElement>(null);

  // Follows the page when it changes, and when the drawer opens on it.
  const at = showing ? pathname : "";
  const [was, setWas] = useState(at);
  if (was !== at) {
    setWas(at);
    if (at && here) {
      setShelf(here.shelf);
      setFolded(folded.filter((key) => key !== id(here.shelf, here.group)));
    }
  }
  useEffect(() => {
    if (!at) return;
    const show = () => {
      const row = root.current?.querySelector<HTMLElement>("[aria-current=page]");
      const box = row?.closest<HTMLElement>("[data-shelf]");
      if (!row || !box) return;
      const top = row.getBoundingClientRect().top - box.getBoundingClientRect().top;
      // A row already in view stays where it was clicked. The top 40px are under the group's pinned name.
      if (top < 40 || top > box.clientHeight - 40) box.scrollTop += top - box.clientHeight / 3;
    };
    show();
    // Again once a shelf that had to open has its height.
    const late = setTimeout(show, 320);
    return () => clearTimeout(late);
  }, [at]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const hide = () => {
    clearTimeout(timer.current);
    // Long enough to cross the gap between two rows, and no longer.
    timer.current = window.setTimeout(() => setLook((last) => last && { ...last, on: false }), 50);
  };
  const point = (page: DocsPage, el: HTMLElement) => {
    // A guide has nothing to look at.
    if (!looks || !page.url.startsWith("/docs/components/")) return hide();
    clearTimeout(timer.current);
    const box = el.getBoundingClientRect();
    const y = Math.min(innerHeight - LOOK_ROOM, Math.max(LOOK_ROOM, box.top + box.height / 2));
    timer.current = window.setTimeout(() => setLook({ slug: page.slug, y, on: true }), look?.on ? 30 : 120);
  };

  const row = (page: DocsPage) => {
    const active = page.url === pathname;
    return (
      <li key={page.url}>
        <DocsLink
          href={page.url}
          aria-current={active ? "page" : undefined}
          onClick={hide}
          onPointerEnter={(event: PointerEvent<HTMLElement>) => event.pointerType === "mouse" && point(page, event.currentTarget)}
          onPointerLeave={hide}
          onFocus={(event: FocusEvent<HTMLElement>) => event.currentTarget.matches(":focus-visible") && point(page, event.currentTarget)}
          onBlur={hide}
          className={cn(
            "flex h-8 items-center gap-2.5 rounded-lg px-3 whitespace-nowrap transition-colors duration-150 ease-out hover:bg-accent hover:text-foreground max-md:h-11",
            ring,
            active ? "bg-accent font-medium text-foreground" : "text-muted-foreground",
          )}
        >
          <span className="truncate">{page.name}</span>
          {active && <span aria-hidden className="ms-auto size-1.5 shrink-0 rounded-[2px] bg-brand" />}
        </DocsLink>
      </li>
    );
  };

  return (
    <nav ref={root} aria-label="Docs" className="flex min-h-0 flex-1 flex-col text-sm max-md:text-[0.9375rem]">
      {shelves.map(({ name, groups }) => {
        const open = name === shelf;
        const soon = groups.length === 0;
        return (
          <section key={name} className={cn("flex min-h-0 shrink-0 basis-12 flex-col overflow-clip border-t transition-[flex-grow] duration-300", ease, open ? "shrink grow" : "grow-0")}>
            <h2 className="shrink-0">
              <button
                type="button"
                disabled={soon}
                aria-expanded={soon ? undefined : open}
                onClick={() => setShelf(name)}
                className={cn(
                  "flex h-12 w-full items-center px-5 text-lg font-semibold tracking-[-0.025em] transition-colors duration-150 ease-out",
                  ring,
                  open ? "text-foreground" : "text-muted-foreground enabled:hover:text-foreground",
                )}
              >
                {name}
                {soon && <span className="ms-auto text-xs font-medium tracking-normal">Soon</span>}
                {!open && name === here?.shelf && <span aria-hidden className="ms-auto size-1.5 rounded-[2px] bg-brand" />}
              </button>
            </h2>
            <div
              data-shelf={name}
              inert={!open}
              className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-4 transition-opacity duration-200 ease-out [scrollbar-width:thin]", !open && "opacity-0")}
            >
              {groups.map((group) => {
                const key = id(name, group.name);
                const alone = groups.length === 1;
                const shown = alone || !folded.includes(key);
                return (
                  <section key={group.name}>
                    {!alone && (
                      <h3 className="sticky top-0 z-10 bg-background">
                        <button
                          type="button"
                          aria-expanded={shown}
                          onClick={() => setFolded(shown ? [...folded, key] : folded.filter((one) => one !== key))}
                          className={cn("flex h-9 w-full items-center rounded-lg px-3 font-medium max-md:h-11", ring)}
                        >
                          {group.name}
                          <ChevronRight aria-hidden className={cn("ms-auto size-3.5 text-muted-foreground transition-transform duration-250", ease, shown && "rotate-90")} />
                        </button>
                      </h3>
                    )}
                    <div inert={!shown} className={cn("grid transition-[grid-template-rows,opacity] duration-250", ease, shown ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0")}>
                      <div className="min-h-0 overflow-hidden">
                        <ul className={cn(rows, "pt-0.5 pb-3")}>
                          {group.parts.map((part) =>
                            part.name ? (
                              <li key={part.name}>
                                <p className="px-3 pt-3 pb-1 text-xs text-muted-foreground">{part.name}</p>
                                <ul className={rows}>{part.pages.map(row)}</ul>
                              </li>
                            ) : (
                              part.pages.map(row)
                            ),
                          )}
                        </ul>
                      </div>
                    </div>
                  </section>
                );
              })}
            </div>
          </section>
        );
      })}
      {look && (
        <div
          data-slot="docs-look"
          data-on={look.on || undefined}
          style={{ top: look.y }}
          className={cn("pointer-events-none fixed left-[272px] z-50 -translate-y-1/2 transition-opacity duration-150 ease-out max-md:hidden", look.on ? "opacity-100 starting:opacity-0" : "opacity-0")}
        >
          <PageLook key={look.slug} slug={look.slug} />
        </div>
      )}
    </nav>
  );
}
